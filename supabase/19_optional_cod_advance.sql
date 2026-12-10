-- =====================================================================
-- 19 · Optional COD advance (delivery charge)
--
-- Run once in Supabase → SQL Editor. Safe to run again. Deletes nothing.
--
--   • store_settings.cod_advance_required (admin switch, default ON)
--       ON  → COD orders must send the delivery charge by bKash/Nagad (as before)
--       OFF → the customer may choose to pay everything on delivery
--   • orders.needs_verification → true for COD orders placed WITHOUT an
--     advance, so the admin can phone the customer before shipping.
-- =====================================================================

-- 1. One-row settings table ------------------------------------------------
create table if not exists public.store_settings (
  id                    boolean primary key default true check (id),
  cod_advance_required  boolean not null default true,
  updated_at            timestamptz not null default now()
);

insert into public.store_settings (id) values (true) on conflict (id) do nothing;

alter table public.store_settings enable row level security;
grant select on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;

drop policy if exists "store_settings: anyone can read" on public.store_settings;
create policy "store_settings: anyone can read" on public.store_settings
  for select to anon, authenticated using (true);

drop policy if exists "store_settings: admin can update" on public.store_settings;
create policy "store_settings: admin can update" on public.store_settings
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 2. Orders: verification flag + relaxed advance rule ----------------------
alter table public.orders add column if not exists needs_verification boolean not null default false;

alter table public.orders drop constraint if exists orders_advance_rules;
alter table public.orders add constraint orders_advance_rules check (
  -- COD without advance (only allowed when the admin switch is OFF, see place_order)
  (payment_method = 'cod' and advance_via is null and transaction_id is null)
  or (
    advance_via in ('bkash', 'nagad')
    and transaction_id is not null and length(trim(transaction_id)) > 0
    and (payment_method = 'cod' or advance_via = payment_method)
  )
) not valid;

create index if not exists orders_needs_verification_idx
  on public.orders (created_at desc) where needs_verification;

-- 3. place_order(): same signature, advance optional for COD when allowed --
create or replace function public.place_order(
  p_customer_name   text,
  p_phone           text,
  p_address         text,
  p_district        text,
  p_delivery_area   public.delivery_area,
  p_payment_method  public.payment_method,
  p_advance_via     public.payment_method,
  p_transaction_id  text,
  p_coupon_code     text default null,
  p_note            text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user         uuid := (select auth.uid());
  v_order_id     uuid;
  v_order_number text;
  v_subtotal     numeric(12,2) := 0;
  v_discount     numeric(12,2) := 0;
  v_total        numeric(12,2);
  v_charge       numeric(10,2) := public.delivery_charge_for(p_delivery_area);
  v_advance_via  public.payment_method;
  v_trx          text := nullif(trim(coalesce(p_transaction_id, '')), '');
  v_no_advance   boolean := false;
  v_required     boolean;
  v_coupon_id    uuid;
  v_unit_price   numeric(10,2);
  v_label        text;
  v_count        integer := 0;
  r              record;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if coalesce(trim(p_customer_name), '') = ''
     or coalesce(trim(p_phone), '') = ''
     or coalesce(trim(p_address), '') = '' then
    raise exception 'missing_delivery_details';
  end if;

  select coalesce((select cod_advance_required from public.store_settings where id), true)
    into v_required;

  if p_payment_method = 'cod' and (p_advance_via is null or p_advance_via = 'cod') and v_trx is null then
    -- COD with no advance at all.
    if v_required then
      raise exception 'advance_required';
    end if;
    v_no_advance := true;
    v_advance_via := null;
  else
    v_advance_via := case when p_payment_method = 'cod' then p_advance_via else p_payment_method end;
    if v_advance_via is null or v_advance_via = 'cod' then
      raise exception 'advance_method_required';
    end if;
    if v_trx is null then
      raise exception 'transaction_id_required';
    end if;
  end if;

  insert into public.orders (
    user_id, customer_name, phone, address, district, note,
    delivery_area, delivery_charge, payment_method, advance_via, transaction_id,
    payment_status, needs_verification
  ) values (
    v_user, trim(p_customer_name), trim(p_phone), trim(p_address), nullif(trim(p_district), ''),
    nullif(trim(p_note), ''),
    p_delivery_area, v_charge, p_payment_method, v_advance_via, v_trx,
    case when v_no_advance then 'unpaid'::public.payment_status else 'pending'::public.payment_status end,
    v_no_advance
  )
  returning id, order_number into v_order_id, v_order_number;

  for r in
    select
      ci.quantity,
      p.id        as product_id,
      p.name_en,
      p.name_bn,
      p.price     as product_price,
      p.is_active as product_active,
      v.id        as variant_id,
      v.size,
      v.color,
      v.price     as variant_price,
      v.is_active as variant_active,
      (select i.url from public.product_images i
        where i.product_id = p.id
        order by i.is_primary desc, i.sort_order
        limit 1) as image_url,
      exists (select 1 from public.product_variants pv where pv.product_id = p.id) as has_variants
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    left join public.product_variants v on v.id = ci.variant_id
    where ci.user_id = v_user
    order by ci.created_at
  loop
    v_count := v_count + 1;

    if not r.product_active or (r.variant_id is not null and not r.variant_active) then
      raise exception 'product_unavailable: %', r.name_en;
    end if;

    if r.variant_id is null and r.has_variants then
      raise exception 'variant_required: %', r.name_en;
    end if;

    if r.variant_id is not null then
      update public.product_variants
        set stock = stock - r.quantity
        where id = r.variant_id and stock >= r.quantity;
    else
      update public.products
        set stock = stock - r.quantity
        where id = r.product_id and stock >= r.quantity;
    end if;

    if not found then
      raise exception 'insufficient_stock: %', r.name_en;
    end if;

    v_unit_price := coalesce(r.variant_price, r.product_price);
    v_label := nullif(concat_ws(' / ', r.size, r.color), '');

    insert into public.order_items (
      order_id, product_id, variant_id, product_name, product_name_bn, variant_label,
      image_url, unit_price, quantity, line_total
    ) values (
      v_order_id, r.product_id, r.variant_id, r.name_en, r.name_bn, v_label,
      r.image_url, v_unit_price, r.quantity, v_unit_price * r.quantity
    );

    v_subtotal := v_subtotal + v_unit_price * r.quantity;
  end loop;

  if v_count = 0 then
    raise exception 'cart_empty';
  end if;

  if coalesce(trim(p_coupon_code), '') <> '' then
    v_discount := public.coupon_discount(p_coupon_code, v_subtotal);

    update public.coupons
      set used_count = used_count + 1
      where code = upper(trim(p_coupon_code))
        and (usage_limit is null or used_count < usage_limit)
      returning id into v_coupon_id;

    if v_coupon_id is null then
      raise exception 'invalid_coupon';
    end if;
  end if;

  v_total := v_subtotal - v_discount + v_charge;

  update public.orders
    set subtotal       = v_subtotal,
        discount       = v_discount,
        total          = v_total,
        advance_amount = case
                           when v_no_advance then 0
                           when p_payment_method = 'cod' then v_charge
                           else v_total
                         end,
        coupon_id      = v_coupon_id,
        coupon_code    = case when v_coupon_id is null then null else upper(trim(p_coupon_code)) end
    where id = v_order_id;

  delete from public.cart_items where user_id = v_user;

  return v_order_number;
end;
$$;

revoke execute on function public.place_order(text, text, text, text, public.delivery_area, public.payment_method, public.payment_method, text, text, text) from public, anon;
grant  execute on function public.place_order(text, text, text, text, public.delivery_area, public.payment_method, public.payment_method, text, text, text) to authenticated;
