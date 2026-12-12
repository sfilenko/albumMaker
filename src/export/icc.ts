// The sRGB ICC profile that every print file embeds. Print services check its description text.
//
// The browser encoders embed a compact profile named "sRGB", which some print services refuse.
// This module builds an ICC v2 display profile with the description "sRGB IEC61966-2.1": the
// sRGB primaries adapted to D50, a D50 white point, and the sRGB transfer function as a table.
// It is built in code, so the app ships no profile file from another vendor.

const DESCRIPTION = 'sRGB IEC61966-2.1';
const COPYRIGHT = 'No copyright, use freely';

// D50, and the sRGB primaries adapted to D50 (the same values as the browser profile).
const D50: XYZ = [0.9642, 1.0, 0.8249];
const RED: XYZ = [0.43607, 0.22249, 0.01392];
const GREEN: XYZ = [0.38515, 0.71687, 0.09708];
const BLUE: XYZ = [0.14307, 0.06061, 0.7141];

const TRC_POINTS = 1024;
const HEADER_BYTES = 128;

type XYZ = [number, number, number];

const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));

class Writer {
  bytes: number[] = [];
  u8(v: number) {
    this.bytes.push(v & 0xff);
  }
  u16(v: number) {
    this.u8(v >> 8);
    this.u8(v);
  }
  u32(v: number) {
    this.u16(v >>> 16);
    this.u16(v);
  }
  sig(s: string) {
    for (const b of ascii(s)) this.u8(b);
  }
  s15f16(v: number) {
    this.u32(Math.round(v * 65536) >>> 0);
  }
  zeros(n: number) {
    for (let i = 0; i < n; i++) this.u8(0);
  }
}

function xyzTag(v: XYZ): number[] {
  const w = new Writer();
  w.sig('XYZ ');
  w.zeros(4);
  v.forEach((c) => w.s15f16(c));
  return w.bytes;
}

/** textDescriptionType (ICC v2): ASCII, then an empty Unicode part and an empty ScriptCode part. */
function descTag(text: string): number[] {
  const w = new Writer();
  w.sig('desc');
  w.zeros(4);
  w.u32(text.length + 1);
  for (const b of ascii(text)) w.u8(b);
  w.u8(0);
  w.u32(0); // Unicode language code
  w.u32(0); // Unicode count
  w.u16(0); // ScriptCode code
  w.u8(0); // ScriptCode count
  w.zeros(67);
  return w.bytes;
}

function textTag(text: string): number[] {
  const w = new Writer();
  w.sig('text');
  w.zeros(4);
  for (const b of ascii(text)) w.u8(b);
  w.u8(0);
  return w.bytes;
}

/** The sRGB transfer function (encoded value to linear light) as a curveType table. */
function trcTag(): number[] {
  const w = new Writer();
  w.sig('curv');
  w.zeros(4);
  w.u32(TRC_POINTS);
  for (let i = 0; i < TRC_POINTS; i++) {
    const v = i / (TRC_POINTS - 1);
    const linear = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    w.u16(Math.round(linear * 65535));
  }
  return w.bytes;
}

function build(): Uint8Array<ArrayBuffer> {
  const trc = trcTag();
  // The three TRC tags share one data block, as the ICC format allows.
  const tags: [string, number[]][] = [
    ['desc', descTag(DESCRIPTION)],
    ['cprt', textTag(COPYRIGHT)],
    ['wtpt', xyzTag(D50)],
    ['rXYZ', xyzTag(RED)],
    ['gXYZ', xyzTag(GREEN)],
    ['bXYZ', xyzTag(BLUE)],
    ['rTRC', trc],
    ['gTRC', trc],
    ['bTRC', trc],
  ];

  const tableBytes = 4 + tags.length * 12;
  const offsets = new Map<number[], number>();
  const data: number[] = [];
  let at = HEADER_BYTES + tableBytes;
  for (const [, block] of tags) {
    if (offsets.has(block)) continue;
    offsets.set(block, at);
    data.push(...block);
    at += block.length;
    while (at % 4 !== 0) {
      data.push(0);
      at++;
    }
  }
  const size = at;

  const w = new Writer();
  // Header.
  w.u32(size);
  w.zeros(4); // preferred CMM
  w.u32(0x02100000); // version 2.1.0
  w.sig('mntr');
  w.sig('RGB ');
  w.sig('XYZ ');
  [2026, 1, 1, 0, 0, 0].forEach((v) => w.u16(v));
  w.sig('acsp');
  w.zeros(4); // primary platform
  w.zeros(4); // flags
  w.zeros(4); // device manufacturer
  w.zeros(4); // device model
  w.zeros(8); // device attributes
  w.u32(0); // rendering intent: perceptual
  D50.forEach((c) => w.s15f16(c)); // PCS illuminant
  w.zeros(4); // creator
  w.zeros(HEADER_BYTES - w.bytes.length);
  // Tag table.
  w.u32(tags.length);
  for (const [sig, block] of tags) {
    w.sig(sig);
    w.u32(offsets.get(block)!);
    w.u32(block.length);
  }
  return new Uint8Array([...w.bytes, ...data]);
}

let cached: Uint8Array<ArrayBuffer> | undefined;

/** The profile bytes. Each call gives a new copy, so a caller cannot change the shared bytes. */
export function srgbProfile(): Uint8Array<ArrayBuffer> {
  cached ??= build();
  return cached.slice();
}
