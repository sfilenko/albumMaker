// The print export: which files, then writing them into a chosen folder or one ZIP.
import { Zip, ZipPassThrough } from 'fflate';
import { printedPages } from '../model/pages';
import type { Album, Rect } from '../model/types';
import { canvasSizeMm, geometry, mmToPx } from '../model/units';
import { readOriginals } from '../photos/originals';
import { downloadBlob, folderPicker } from '../storage/layoutFile';
import { renderRegion } from './render';

export interface ExportJob { file: string; spreadId: string; regionMm: Rect; px: { w: number; h: number } }

export type ExportKind = 'spreads' | 'pages';

const pad = (n: number, width: number) => String(n).padStart(width, '0');
const pxOf = (r: Rect) => ({ w: mmToPx(r.w), h: mmToPx(r.h) });

export const jobKind = (job: ExportJob): ExportKind => (job.file.startsWith('spreads/') ? 'spreads' : 'pages');

/** Every non-cover spread as a whole canvas, then every printed page in book order. */
export function exportPlan(a: Album): ExportJob[] {
  const { bleed: b, pageW, trimH } = geometry(a.settings);
  const canvas = canvasSizeMm(a.settings);
  const jobs: ExportJob[] = [];

  a.spreads
    .filter((s) => !s.isCover)
    .forEach((s, i) => {
      const regionMm = { x: 0, y: 0, w: canvas.w, h: canvas.h };
      jobs.push({ file: `spreads/${pad(i + 1, 2)}.jpg`, spreadId: s.id, regionMm, px: pxOf(regionMm) });
    });

  for (const p of printedPages(a)) {
    // With bleed, the fold-side bleed of a page is the neighbouring page's image.
    const regionMm =
      a.settings.pageExport === 'bleed'
        ? { x: p.side === 'left' ? 0 : pageW, y: 0, w: pageW + 2 * b, h: trimH + 2 * b }
        : { x: (p.side === 'left' ? 0 : pageW) + b, y: b, w: pageW, h: trimH };
    jobs.push({ file: `pages/page-${pad(p.page, 3)}.jpg`, spreadId: p.spreadId, regionMm, px: pxOf(regionMm) });
  }
  return jobs;
}

interface Sink { write(path: string, blob: Blob): Promise<void>; close(): Promise<void> }

export const safeName = (name: string) => name.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'album';

async function folderSink(root: FileSystemDirectoryHandle, albumName: string): Promise<Sink> {
  const top = await root.getDirectoryHandle(`export-${safeName(albumName)}`, { create: true });
  return {
    async write(path, blob) {
      const [dir, name] = path.split('/');
      const sub = await top.getDirectoryHandle(dir, { create: true });
      const writable = await (await sub.getFileHandle(name, { create: true })).createWritable();
      await writable.write(blob);
      await writable.close();
    },
    async close() {},
  };
}

function zipSink(albumName: string): Sink {
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let done!: () => void;
  let failed!: (e: unknown) => void;
  const finished = new Promise<void>((resolve, reject) => {
    done = resolve;
    failed = reject;
  });
  const zip = new Zip((err, chunk, final) => {
    if (err) return failed(err);
    chunks.push(chunk as Uint8Array<ArrayBuffer>);
    if (final) done();
  });
  return {
    async write(path, blob) {
      // JPEG data does not compress, so the files are stored as they are.
      const entry = new ZipPassThrough(path);
      zip.add(entry);
      entry.push(new Uint8Array(await blob.arrayBuffer()), true);
    },
    async close() {
      zip.end();
      await finished;
      downloadBlob(new Blob(chunks, { type: 'application/zip' }), `export-${safeName(albumName)}.zip`, 60_000);
    },
  };
}

/**
 * Renders the jobs of the chosen kinds one at a time. Throws `MissingOriginalsError` before it
 * writes anything when an original of a used photo cannot be read. A folder picker that the
 * user cancels rejects with an `AbortError`.
 */
export async function runExport(
  a: Album,
  onProgress: (done: number, total: number) => void,
  kinds: ExportKind[] = ['spreads', 'pages'],
): Promise<void> {
  const jobs = exportPlan(a).filter((j) => kinds.includes(jobKind(j)));
  const spreadIds = new Set(jobs.map((j) => j.spreadId));
  const used = new Set(
    a.spreads.filter((s) => spreadIds.has(s.id)).flatMap((s) => s.cells.flatMap((c) => (c.photoId ? [c.photoId] : []))),
  );

  const files = await readOriginals(a.id, a.photos.filter((p) => used.has(p.id)));

  const picker = folderPicker();
  const sink = picker ? await folderSink(await picker({ mode: 'readwrite' }), a.name) : zipSink(a.name);

  onProgress(0, jobs.length);
  for (const [i, job] of jobs.entries()) {
    const spread = a.spreads.find((s) => s.id === job.spreadId)!;
    const blob = await renderRegion(a, spread, job.regionMm, job.px, (meta) =>
      createImageBitmap(files.get(meta.id)!, { imageOrientation: 'from-image' }),
    );
    await sink.write(job.file, blob);
    onProgress(i + 1, jobs.length);
  }
  await sink.close();
}
