'use client';

import Image from 'next/image';
import { memo, useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import { formatNumber, formatPrice, isValidBdPhone } from '@/lib/format';
import { whatsappLink } from '@/config/site';
import { CheckIcon, CloseIcon, SearchIcon, WhatsAppIcon } from '@/components/icons';
import {
  designs,
  fabrics,
  MIN_QUANTITY,
  pricePerPiece,
  type CollarId,
  type Design,
  type FabricId,
  type JerseyCopy,
  type SleeveId,
} from './data';

/** Designs shown before "View all designs" is pressed. */
const FIRST_DESIGNS = 8;
const OWN_DESIGN = 'own';
const MAX_FILE_BYTES = 15 * 1024 * 1024;

type Errors = Partial<Record<'name' | 'phone' | 'team' | 'design' | 'quantity' | 'file', string>>;

/* ---------------------------------------------------------------- Gallery */

const DesignCard = memo(function DesignCard({
  design,
  selected,
  copy,
  locale,
  onSelect,
  onZoom,
}: {
  design: Design;
  selected: boolean;
  copy: JerseyCopy;
  locale: Locale;
  onSelect: (id: string) => void;
  onZoom: (design: Design) => void;
}) {
  const label = `${copy.design} ${formatNumber(Number(design.id), locale)}`;
  return (
    <li
      className={`card-lift flex flex-col overflow-hidden rounded-xl border bg-white ${
        selected ? 'border-brand ring-2 ring-brand' : 'border-border'
      }`}
    >
      <button
        type="button"
        onClick={() => onZoom(design)}
        aria-label={`${copy.zoom}: ${label}`}
        className="group relative block aspect-square overflow-hidden bg-white"
      >
        <Image
          src={design.src}
          alt={`ALPA ZONE BD custom jersey — ${label}`}
          fill
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.04]"
        />
        <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-ink shadow">
          <SearchIcon className="size-4" />
        </span>
        {selected && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">
            <CheckIcon className="size-3.5" />
            {copy.selected}
          </span>
        )}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-3">
        <span className="text-sm font-semibold text-ink">{label}</span>
        <button
          type="button"
          onClick={() => onSelect(design.id)}
          aria-pressed={selected}
          className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${
            selected
              ? 'bg-brand text-white'
              : 'border border-brand text-brand hover:bg-brand hover:text-white'
          }`}
        >
          {selected ? copy.selected : copy.select}
        </button>
      </div>
    </li>
  );
});

/* ---------------------------------------------------------- Small helpers */

function ChoiceGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border-strong bg-white px-3 py-2 text-sm transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="size-4 shrink-0 accent-[var(--color-brand)]"
            />
            <span className="min-w-0">
              <span className="block font-medium text-ink">{option.label}</span>
              {option.hint && <span className="block text-xs text-zinc-600">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm font-medium text-sale">
      {message}
    </p>
  );
}

/* ---------------------------------------------------------------- Builder */

/**
 * Design gallery + inquiry form. `children` (the price table and delivery
 * info, rendered on the server) is shown between the two.
 * Nothing is saved on the site: the form only opens WhatsApp with a message.
 */
export function JerseyBuilder({
  copy,
  locale,
  children,
}: {
  copy: JerseyCopy;
  locale: Locale;
  children: ReactNode;
}) {
  const [design, setDesign] = useState('');
  const [fabric, setFabric] = useState<FabricId>('pp');
  const [collar, setCollar] = useState<CollarId>('round');
  const [sleeve, setSleeve] = useState<SleeveId>('half');
  const [quantity, setQuantity] = useState(String(MIN_QUANTITY));
  const [fileName, setFileName] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [showAll, setShowAll] = useState(false);
  const [zoomed, setZoomed] = useState<Design | null>(null);
  const [sentUrl, setSentUrl] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);

  const onSelect = useCallback((id: string) => {
    setDesign((current) => (current === id ? '' : id));
    setErrors((current) => ({ ...current, design: undefined }));
  }, []);
  const onZoom = useCallback((item: Design) => setZoomed(item), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (zoomed && dialog && !dialog.open) dialog.showModal();
  }, [zoomed]);

  const qty = Number.parseInt(quantity, 10) || 0;
  const unitPrice = pricePerPiece(fabric, collar, sleeve);
  const total = unitPrice * qty;
  const fabricName = fabrics.find((item) => item.id === fabric)!.name;
  const collarName = collar === 'round' ? copy.roundNeck : copy.poloCollar;
  const sleeveName = sleeve === 'half' ? copy.halfSleeve : copy.fullSleeve;
  const designName = (id: string) => `${copy.design} ${formatNumber(Number(id), locale)}`;
  const visible = showAll ? designs : designs.slice(0, FIRST_DESIGNS);

  function changeQuantity(next: number) {
    setQuantity(String(Math.max(MIN_QUANTITY, next)));
    setErrors((current) => ({ ...current, quantity: undefined }));
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setFileName('');
      return;
    }
    const okType = file.type.startsWith('image/') || file.type === 'application/pdf';
    if (!okType || file.size > MAX_FILE_BYTES) {
      event.target.value = '';
      setFileName('');
      setErrors((current) => ({ ...current, file: copy.errFile }));
      return;
    }
    setFileName(file.name);
    setErrors((current) => ({ ...current, file: undefined }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? '').trim();
    const name = text('name');
    const phone = text('phone');
    const team = text('team');
    const notes = text('notes');

    const next: Errors = {};
    if (!name) next.name = copy.errName;
    if (!isValidBdPhone(phone)) next.phone = copy.errPhone;
    if (!team) next.team = copy.errTeam;
    if (!design) next.design = copy.errDesign;
    else if (design === OWN_DESIGN && !fileName) next.file = copy.errFileNeeded;
    if (qty < MIN_QUANTITY) next.quantity = copy.errQuantity;
    setErrors(next);

    const firstError = Object.keys(next)[0];
    if (firstError) {
      form.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }

    const origin = window.location.origin;
    const selected = designs.find((item) => item.id === design);
    const lines = [
      `*${copy.msgTitle}*`,
      '',
      `${copy.name}: ${name}`,
      `${copy.phone}: ${phone}`,
      `${copy.team}: ${team}`,
      '',
      selected
        ? `${copy.selectedDesign}: ${designName(selected.id)}\n${copy.msgDesignLink}: ${origin}${selected.src}`
        : `${copy.selectedDesign}: ${copy.ownDesignOption}`,
      ...(fileName ? [`${copy.msgOwnFile}: ${fileName} (${copy.msgOwnFileNote})`] : []),
      `${copy.fabric}: ${fabricName}`,
      `${copy.type}: ${collarName}`,
      `${copy.sleeve}: ${sleeveName}`,
      `${copy.quantity}: ${formatNumber(qty, locale)} ${copy.pieces}`,
      '',
      `${copy.perPiece}: ${formatPrice(unitPrice, locale)}`,
      `*${copy.total}: ${formatPrice(total, locale)}*`,
      ...(notes ? ['', `${copy.msgNotes}: ${notes}`] : []),
      '',
      `_${copy.msgFooter}_`,
    ];
    const url = whatsappLink(lines.join('\n'));
    setSentUrl(url);
    const opened = window.open(url, '_blank');
    if (opened) opened.opener = null;
    else window.location.href = url;
  }

  const sectionTitle = 'font-display text-2xl font-bold text-brand sm:text-3xl';

  return (
    <>
      {/* ---- Designs ---- */}
      <section id="designs" className="container-page scroll-mt-32 pt-10">
        <h2 className={sectionTitle}>{copy.designsTitle}</h2>
        <p className="mt-1 text-zinc-700">{copy.designsText}</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {visible.map((item) => (
            <DesignCard
              key={item.id}
              design={item}
              selected={design === item.id}
              copy={copy}
              locale={locale}
              onSelect={onSelect}
              onZoom={onZoom}
            />
          ))}
        </ul>
        {designs.length > FIRST_DESIGNS && (
          <div className="mt-5 text-center">
            <button type="button" onClick={() => setShowAll((value) => !value)} className="btn-outline">
              {showAll ? copy.showLess : `${copy.viewAll} (${formatNumber(designs.length, locale)})`}
            </button>
          </div>
        )}
      </section>

      <dialog
        ref={dialogRef}
        onClose={() => setZoomed(null)}
        onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
        aria-label={zoomed ? designName(zoomed.id) : copy.zoom}
        className="m-auto w-[min(92vw,42rem)] rounded-2xl bg-white p-0 backdrop:bg-footer/70"
      >
        {zoomed && (
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
              <span className="font-semibold text-ink">{designName(zoomed.id)}</span>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label={copy.close}
                className="grid size-10 place-items-center rounded-full hover:bg-brand/10 hover:text-brand"
              >
                <CloseIcon className="size-6" />
              </button>
            </div>
            <div className="relative aspect-square w-full">
              <Image src={zoomed.src} alt={designName(zoomed.id)} fill sizes="(min-width: 768px) 672px, 92vw" className="object-contain" />
            </div>
            <div className="p-3">
              <button
                type="button"
                onClick={() => {
                  if (design !== zoomed.id) onSelect(zoomed.id);
                  dialogRef.current?.close();
                }}
                className="btn-primary w-full"
              >
                {design === zoomed.id ? copy.selected : copy.select}
              </button>
            </div>
          </div>
        )}
      </dialog>

      {children}

      {/* ---- Inquiry form ---- */}
      <section id="order" className="container-page scroll-mt-32 pt-10">
        <h2 className={sectionTitle}>{copy.formTitle}</h2>
        <p className="mt-1 text-zinc-700">{copy.formText}</p>

        <form
          noValidate
          onSubmit={onSubmit}
          className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]"
        >
          <div className="space-y-5 rounded-2xl border border-border bg-white p-4 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cj-name" className="mb-1.5 block text-sm font-semibold text-ink">
                  {copy.name} <span className="text-sale">*</span>
                </label>
                <input
                  id="cj-name"
                  name="name"
                  autoComplete="name"
                  maxLength={80}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby="cj-name-err"
                  className="field"
                />
                <FieldError id="cj-name-err" message={errors.name} />
              </div>
              <div>
                <label htmlFor="cj-phone" className="mb-1.5 block text-sm font-semibold text-ink">
                  {copy.phone} <span className="text-sale">*</span>
                </label>
                <input
                  id="cj-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  maxLength={20}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby="cj-phone-err"
                  className="field"
                />
                <FieldError id="cj-phone-err" message={errors.phone} />
              </div>
            </div>

            <div>
              <label htmlFor="cj-team" className="mb-1.5 block text-sm font-semibold text-ink">
                {copy.team} <span className="text-sale">*</span>
              </label>
              <input
                id="cj-team"
                name="team"
                autoComplete="organization"
                maxLength={100}
                aria-invalid={Boolean(errors.team)}
                aria-describedby="cj-team-err"
                className="field"
              />
              <FieldError id="cj-team-err" message={errors.team} />
            </div>

            <div>
              <label htmlFor="cj-design" className="mb-1.5 block text-sm font-semibold text-ink">
                {copy.selectedDesign} <span className="text-sale">*</span>
              </label>
              <select
                id="cj-design"
                name="design"
                value={design}
                onChange={(event) => {
                  setDesign(event.target.value);
                  setErrors((current) => ({ ...current, design: undefined }));
                }}
                aria-invalid={Boolean(errors.design)}
                aria-describedby="cj-design-err"
                className="field"
              >
                <option value="">{copy.chooseDesign}</option>
                {designs.map((item) => (
                  <option key={item.id} value={item.id}>
                    {designName(item.id)}
                  </option>
                ))}
                <option value={OWN_DESIGN}>{copy.ownDesignOption}</option>
              </select>
              <FieldError id="cj-design-err" message={errors.design} />
            </div>

            <ChoiceGroup
              legend={copy.fabric}
              name="fabric"
              value={fabric}
              onChange={setFabric}
              options={fabrics.map((item) => ({
                value: item.id,
                label: item.name,
                hint: `${formatPrice(item.prices.round.half, locale)} – ${formatPrice(item.prices.polo.full, locale)}`,
              }))}
            />
            <ChoiceGroup
              legend={copy.type}
              name="collar"
              value={collar}
              onChange={setCollar}
              options={[
                { value: 'round', label: copy.roundNeck },
                { value: 'polo', label: copy.poloCollar },
              ]}
            />
            <ChoiceGroup
              legend={copy.sleeve}
              name="sleeve"
              value={sleeve}
              onChange={setSleeve}
              options={[
                { value: 'half', label: copy.halfSleeve },
                { value: 'full', label: copy.fullSleeve },
              ]}
            />

            <div>
              <label htmlFor="cj-quantity" className="mb-1.5 block text-sm font-semibold text-ink">
                {copy.quantity} <span className="text-sale">*</span>
              </label>
              <div className="flex max-w-xs items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => changeQuantity(qty - 1)}
                  aria-label="−1"
                  className="btn-outline w-12 shrink-0 px-0 text-xl"
                >
                  −
                </button>
                <input
                  id="cj-quantity"
                  name="quantity"
                  type="number"
                  inputMode="numeric"
                  min={MIN_QUANTITY}
                  step={1}
                  value={quantity}
                  onChange={(event) => {
                    setQuantity(event.target.value.replace(/[^0-9]/g, '').slice(0, 5));
                    setErrors((current) => ({ ...current, quantity: undefined }));
                  }}
                  aria-invalid={Boolean(errors.quantity) || qty < MIN_QUANTITY}
                  aria-describedby="cj-quantity-hint cj-quantity-err"
                  className="field min-w-0 text-center text-lg font-semibold"
                />
                <button
                  type="button"
                  onClick={() => changeQuantity(qty + 1)}
                  aria-label="+1"
                  className="btn-outline w-12 shrink-0 px-0 text-xl"
                >
                  +
                </button>
              </div>
              <p id="cj-quantity-hint" className="mt-1 text-xs text-zinc-600">
                {copy.minHint}
              </p>
              <FieldError
                id="cj-quantity-err"
                message={errors.quantity ?? (quantity && qty < MIN_QUANTITY ? copy.errQuantity : undefined)}
              />
            </div>

            <div>
              <label htmlFor="cj-file" className="mb-1.5 block text-sm font-semibold text-ink">
                {copy.upload}
              </label>
              <input
                id="cj-file"
                name="file"
                type="file"
                accept="image/*,application/pdf"
                onChange={onFile}
                aria-describedby="cj-file-note cj-file-err"
                className="block w-full min-w-0 text-sm text-zinc-700 file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand file:px-4 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-dark"
              />
              <p
                id="cj-file-note"
                className="mt-2 rounded-xl border border-gold/60 bg-gold/15 p-3 text-sm text-brand-dark"
              >
                {copy.uploadNote}
              </p>
              <FieldError id="cj-file-err" message={errors.file} />
            </div>

            <div>
              <label htmlFor="cj-notes" className="mb-1.5 block text-sm font-semibold text-ink">
                {copy.notes}
              </label>
              <textarea
                id="cj-notes"
                name="notes"
                rows={4}
                maxLength={1000}
                placeholder={copy.notesPlaceholder}
                className="field resize-y"
              />
            </div>
          </div>

          {/* ---- Live price ---- */}
          <aside className="rounded-2xl border border-border bg-white p-4 sm:p-6 lg:sticky lg:top-36">
            <h3 className="text-xl font-bold text-brand">{copy.summaryTitle}</h3>
            <dl className="mt-3 divide-y divide-border text-sm" aria-live="polite">
              {[
                [copy.selectedDesign, design === OWN_DESIGN ? copy.ownDesignOption : design ? designName(design) : '—'],
                [copy.fabric, fabricName],
                [copy.type, collarName],
                [copy.sleeve, sleeveName],
                [copy.quantity, `${formatNumber(qty, locale)} ${copy.pieces}`],
                [copy.perPiece, formatPrice(unitPrice, locale)],
              ].map(([term, value]) => (
                <div key={term} className="flex justify-between gap-3 py-2">
                  <dt className="text-zinc-600">{term}</dt>
                  <dd className="text-right font-medium text-ink">{value}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-3 pt-3">
                <dt className="font-semibold text-ink">{copy.total}</dt>
                <dd className="text-2xl font-bold text-brand">{formatPrice(total, locale)}</dd>
              </div>
            </dl>

            <button type="submit" className="btn-whatsapp mt-4 w-full text-base">
              <WhatsAppIcon className="size-5" />
              {copy.orderWhatsApp}
            </button>
            {sentUrl && (
              <p className="mt-2 text-center text-sm text-zinc-700">
                {copy.popupBlocked}{' '}
                <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
                  WhatsApp
                </a>
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-zinc-600">{copy.inquiryNote}</p>
          </aside>
        </form>
      </section>
    </>
  );
}
