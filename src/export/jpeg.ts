// Print resolution and colour profile in the JPEG header. Canvas encoders write 72 or 96 dpi,
// or none, and embed a compact profile that some print services refuse.

const SOI = [0xff, 0xd8];
const APP0 = [0xff, 0xe0];
const JFIF = [0x4a, 0x46, 0x49, 0x46, 0x00];

// Byte offsets inside a file that starts with SOI and then the JFIF APP0 segment.
const UNITS_AT = 13;
const UNITS_DPI = 1;

const hasAt = (bytes: Uint8Array, at: number, want: number[]) => want.every((b, i) => bytes[at + i] === b);

/**
 * Sets the JFIF density to `dpi` in both directions. A file without a JFIF APP0 segment gets
 * one after SOI (18 bytes). The input is not changed.
 */
export function setJpegDpi(bytes: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> {
  if (!hasAt(bytes, 0, SOI)) throw new Error('Not a JPEG file');
  const hi = (dpi >> 8) & 0xff;
  const lo = dpi & 0xff;

  if (hasAt(bytes, 2, APP0) && hasAt(bytes, 6, JFIF)) {
    const out = bytes.slice();
    out.set([UNITS_DPI, hi, lo, hi, lo], UNITS_AT);
    return out;
  }

  // Length 16 counts itself; version 1.01; no thumbnail.
  const segment = [...APP0, 0x00, 0x10, ...JFIF, 0x01, 0x01, UNITS_DPI, hi, lo, hi, lo, 0x00, 0x00];
  const out = new Uint8Array(bytes.length + segment.length);
  out.set(SOI, 0);
  out.set(segment, 2);
  out.set(bytes.subarray(2), 2 + segment.length);
  return out;
}

const APP2 = 0xe2;
const SOS = 0xda;
const ICC_HEADER = [...'ICC_PROFILE'].map((c) => c.charCodeAt(0)).concat(0x00);
// The segment length field counts itself (2), the ICC header (12) and the sequence bytes (2).
const ICC_OVERHEAD = 2 + ICC_HEADER.length + 2;
const MAX_SEGMENT = 0xffff;

/**
 * Embeds `profile` as the only ICC profile of the file: every APP2 `ICC_PROFILE` segment is
 * removed, and one segment (sequence 1 of 1) goes after the JFIF APP0 segment, or after SOI
 * when there is none. All other segments and the scan data stay byte for byte. The input is
 * not changed.
 */
export function setJpegIcc(bytes: Uint8Array, profile: Uint8Array): Uint8Array<ArrayBuffer> {
  if (!hasAt(bytes, 0, SOI)) throw new Error('Not a JPEG file');
  if (profile.length + ICC_OVERHEAD > MAX_SEGMENT) throw new Error('ICC profile too large for one segment');

  // The marker segments before the scan, as [start, end) ranges.
  const segments: { start: number; end: number; icc: boolean; app0: boolean }[] = [];
  let i = 2;
  while (i + 4 <= bytes.length && bytes[i] === 0xff && bytes[i + 1] !== SOS) {
    const end = i + 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
    if (end > bytes.length) throw new Error('Damaged JPEG segment');
    segments.push({
      start: i,
      end,
      icc: bytes[i + 1] === APP2 && hasAt(bytes, i + 4, ICC_HEADER),
      app0: bytes[i + 1] === APP0[1] && hasAt(bytes, i + 4, JFIF),
    });
    i = end;
  }

  const length = profile.length + ICC_OVERHEAD;
  const icc = new Uint8Array(2 + length);
  icc.set([0xff, APP2, length >> 8, length & 0xff, ...ICC_HEADER, 1, 1], 0);
  icc.set(profile, 2 + ICC_OVERHEAD);

  const kept = segments.filter((s) => !s.icc);
  const afterApp0 = kept.length > 0 && kept[0].app0 && kept[0].start === 2 ? 1 : 0;
  const parts: Uint8Array[] = [bytes.subarray(0, 2)];
  kept.slice(0, afterApp0).forEach((s) => parts.push(bytes.subarray(s.start, s.end)));
  parts.push(icc);
  kept.slice(afterApp0).forEach((s) => parts.push(bytes.subarray(s.start, s.end)));
  parts.push(bytes.subarray(i));

  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
