// The album settings. Each change applies at once to every spread.
import { useEffect, useState } from 'preact/hooks';
import { updateSettings } from '../model/album';
import type { AlbumSettings, BookFormat, BookStart, FormatId, PageExport } from '../model/types';
import { CUSTOM_LIMITS, FORMAT_PRESETS, geometry, mmToPx } from '../model/units';
import type { AlbumStore } from '../state/store';
import { strings } from './strings';

type NumberField = 'gapMm' | 'marginMm' | 'safeMm';

const NUMBER_FIELDS: { field: NumberField; id: string; label: string; max: number }[] = [
  { field: 'gapMm', id: 'gap', label: strings.settingGap, max: 20 },
  { field: 'marginMm', id: 'margin', label: strings.settingMargin, max: 30 },
  { field: 'safeMm', id: 'safe', label: strings.settingSafe, max: 20 },
];

const BACKGROUNDS: { id: string; colour: string; label: string }[] = [
  { id: 'ivory', colour: '#f4efe6', label: strings.bgIvory },
  { id: 'white', colour: '#ffffff', label: strings.bgWhite },
  { id: 'black', colour: '#1d1d1d', label: strings.bgBlack },
];

const FORMATS: { id: FormatId; label: string }[] = [
  { id: 'cyfrolab-30x30', label: strings.formatCyfrolab('30×30') },
  { id: 'cyfrolab-23x23', label: strings.formatCyfrolab('23×23') },
  { id: 'cyfrolab-20x30', label: strings.formatCyfrolab('20×30') },
  { id: 'cyfrolab-29x19', label: strings.formatCyfrolab('29×19') },
  { id: 'cyfrolab-19x19', label: strings.formatCyfrolab('19×19') },
  { id: 'custom', label: strings.formatCustom },
];

type SizeField = 'trimWMm' | 'trimHMm';

const SIZE_FIELDS: { field: SizeField; id: string; label: string; limits: { min: number; max: number } }[] = [
  { field: 'trimWMm', id: 'w', label: strings.formatCustomWidth(CUSTOM_LIMITS.w.min, CUSTOM_LIMITS.w.max), limits: CUSTOM_LIMITS.w },
  { field: 'trimHMm', id: 'h', label: strings.formatCustomHeight(CUSTOM_LIMITS.h.min, CUSTOM_LIMITS.h.max), limits: CUSTOM_LIMITS.h },
];

const BOOK_STARTS: { value: BookStart; label: string }[] = [
  { value: 'full-spread', label: strings.bookStartFullSpread },
  { value: 'single-right', label: strings.bookStartSingleRight },
];

export function SettingsDialog({ store, onClose }: { store: AlbumStore; onClose: () => void }) {
  const s = store.album.value.settings;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // A run of changes to one field is one undo step.
  const set = <K extends keyof AlbumSettings>(field: K, value: AlbumSettings[K]) =>
    store.dispatch((a) => updateSettings(a, { [field]: value }), { coalesce: `settings:${field}` });

  const setNumber = (field: NumberField, max: number, raw: string) => {
    if (raw.trim() === '') return;
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    set(field, Math.min(Math.max(n, 0), max));
  };

  const g = geometry(s);
  // Each format choice is its own undo step, so it dispatches with no coalesce key.
  const setFormat = (id: FormatId) => {
    const format: BookFormat =
      id === 'custom' ? { id, trimWMm: s.format.trimWMm, trimHMm: s.format.trimHMm } : { id, ...FORMAT_PRESETS[id] };
    store.dispatch((a) => updateSettings(a, { format }));
  };

  // The text of a size field while the person types in it. Without a draft the field shows the
  // size that the album uses.
  const [draft, setDraft] = useState<Partial<Record<SizeField, string>>>({});

  const sizeOf = (raw: string, limits: { min: number; max: number }): number | null => {
    const n = Number(raw);
    return raw.trim() !== '' && Number.isFinite(n) && n >= limits.min && n <= limits.max ? n : null;
  };

  // A value that is empty, not a number, or outside CUSTOM_LIMITS is not applied.
  const setSize = (field: SizeField, limits: { min: number; max: number }, raw: string) => {
    setDraft((d) => ({ ...d, [field]: raw }));
    const n = sizeOf(raw, limits);
    if (n === null) return;
    const format: BookFormat = { ...store.album.value.settings.format, id: 'custom', [field]: n };
    store.dispatch((a) => updateSettings(a, { format }), { coalesce: `settings:format-${field}` });
  };

  // On leaving a size field, the draft goes and the field shows the size that the album uses.
  const restoreSize = (field: SizeField) =>
    setDraft((d) => {
      const { [field]: _gone, ...rest } = d;
      return rest;
    });

  const exportOptions: { value: PageExport; label: string }[] = [
    { value: 'bleed', label: strings.exportWithBleed(mmToPx(g.pageW + 2 * g.bleed), mmToPx(g.trimH + 2 * g.bleed)) },
    { value: 'trim', label: strings.exportTrim(mmToPx(g.pageW), mmToPx(g.trimH)) },
  ];

  return (
    <div class="settings-dialog" role="dialog" aria-label={strings.settingsTitle} data-testid="settings-dialog">
      <div class="settings-head">
        <h2>{strings.settingsTitle}</h2>
        <button type="button" data-testid="settings-close" onClick={onClose}>
          {strings.close}
        </button>
      </div>

      <fieldset class="setting">
        <legend>{strings.settingFormat}</legend>
        {FORMATS.map((f) => (
          <label key={f.id} class="choice">
            <input
              type="radio"
              name="book-format"
              data-testid={`setting-format-${f.id}`}
              checked={s.format.id === f.id}
              onChange={() => setFormat(f.id)}
            />
            {f.label}
          </label>
        ))}
        {s.format.id === 'custom' &&
          SIZE_FIELDS.map(({ field, id, label, limits }) => (
            <label key={field} class="setting format-size">
              <span>{label}</span>
              <input
                type="number"
                data-testid={`setting-format-${id}`}
                min={limits.min}
                max={limits.max}
                step={1}
                value={draft[field] ?? String(s.format[field])}
                aria-invalid={draft[field] !== undefined && sizeOf(draft[field], limits) === null}
                onInput={(e) => setSize(field, limits, (e.target as HTMLInputElement).value)}
                onBlur={() => restoreSize(field)}
              />
            </label>
          ))}
      </fieldset>

      {NUMBER_FIELDS.map(({ field, id, label, max }) => (
        <label key={field} class="setting">
          <span>{label}</span>
          <input
            type="number"
            data-testid={`setting-${id}`}
            min={0}
            max={max}
            step={1}
            value={s[field]}
            onInput={(e) => setNumber(field, max, (e.target as HTMLInputElement).value)}
          />
        </label>
      ))}

      <fieldset class="setting">
        <legend>{strings.settingBackground}</legend>
        {BACKGROUNDS.map((b) => (
          <label key={b.id} class="choice">
            <input
              type="radio"
              name="background"
              data-testid={`setting-bg-${b.id}`}
              checked={s.background === b.colour}
              onChange={() => set('background', b.colour)}
            />
            <span class="swatch" style={{ background: b.colour }} />
            {b.label}
          </label>
        ))}
      </fieldset>

      <label class="setting choice">
        <input
          type="checkbox"
          data-testid="setting-guides"
          checked={s.showGuides}
          onChange={(e) => set('showGuides', (e.target as HTMLInputElement).checked)}
        />
        {strings.settingShowGuides}
      </label>

      <fieldset class="setting">
        <legend>{strings.settingBookStart}</legend>
        {BOOK_STARTS.map((b) => (
          <label key={b.value} class="choice">
            <input
              type="radio"
              name="book-start"
              data-testid={`setting-book-${b.value}`}
              checked={s.bookStart === b.value}
              onChange={() => set('bookStart', b.value)}
            />
            {b.label}
          </label>
        ))}
      </fieldset>

      <fieldset class="setting">
        <legend>{strings.settingPageExport}</legend>
        {exportOptions.map((o) => (
          <label key={o.value} class="choice">
            <input
              type="radio"
              name="page-export"
              data-testid={`setting-export-${o.value}`}
              checked={s.pageExport === o.value}
              onChange={() => set('pageExport', o.value)}
            />
            {o.label}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
