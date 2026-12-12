import { expect, test } from 'vitest';
import { srgbProfile } from '../../src/export/icc';

const p = srgbProfile();
const view = new DataView(p.buffer, p.byteOffset, p.byteLength);
const sig = (at: number) => String.fromCharCode(...p.subarray(at, at + 4));
const s15f16 = (at: number) => view.getInt32(at) / 65536;

/** The tag table: signature → { offset, size }. */
function tags(): Map<string, { offset: number; size: number }> {
  const out = new Map<string, { offset: number; size: number }>();
  const count = view.getUint32(128);
  for (let i = 0; i < count; i++) {
    const at = 132 + i * 12;
    out.set(sig(at), { offset: view.getUint32(at + 4), size: view.getUint32(at + 8) });
  }
  return out;
}

function xyz(name: string): number[] {
  const t = tags().get(name)!;
  expect(sig(t.offset)).toBe('XYZ ');
  return [0, 1, 2].map((k) => s15f16(t.offset + 8 + k * 4));
}

test('the header declares the byte length, ICC version 2.1, a display RGB profile on XYZ, and acsp', () => {
  expect(view.getUint32(0)).toBe(p.length);
  expect(p[8]).toBe(2);
  expect(p[9]).toBe(0x10);
  expect(sig(12)).toBe('mntr');
  expect(sig(16)).toBe('RGB ');
  expect(sig(20)).toBe('XYZ ');
  expect(sig(36)).toBe('acsp');
  expect([s15f16(68), s15f16(72), s15f16(76)].map((v) => v.toFixed(4))).toEqual(['0.9642', '1.0000', '0.8249']);
});

test('the description is exactly "sRGB IEC61966-2.1"', () => {
  const t = tags().get('desc')!;
  expect(sig(t.offset)).toBe('desc');
  const n = view.getUint32(t.offset + 8);
  const text = new TextDecoder('ascii').decode(p.subarray(t.offset + 12, t.offset + 12 + n));
  expect(text).toBe('sRGB IEC61966-2.1\0');
});

test('the profile has every tag a matrix/TRC display profile needs, each inside the file', () => {
  const t = tags();
  for (const name of ['desc', 'cprt', 'wtpt', 'rXYZ', 'gXYZ', 'bXYZ', 'rTRC', 'gTRC', 'bTRC']) {
    const tag = t.get(name);
    expect(tag, name).toBeDefined();
    expect(tag!.offset % 4).toBe(0);
    expect(tag!.offset + tag!.size).toBeLessThanOrEqual(p.length);
  }
});

test('the colorants are the sRGB primaries adapted to D50, and the white point is D50', () => {
  const close = (got: number[], want: number[]) => got.forEach((v, i) => expect(v).toBeCloseTo(want[i], 4));
  close(xyz('rXYZ'), [0.43607, 0.22249, 0.01392]);
  close(xyz('gXYZ'), [0.38515, 0.71687, 0.09708]);
  close(xyz('bXYZ'), [0.14307, 0.06061, 0.7141]);
  close(xyz('wtpt'), [0.9642, 1.0, 0.8249]);
});

test('each TRC is the sRGB transfer function: 0 at black, 65535 at white, 0.2140 linear at 50 %', () => {
  const t = tags().get('rTRC')!;
  expect(sig(t.offset)).toBe('curv');
  const n = view.getUint32(t.offset + 8);
  expect(n).toBe(1024);
  const at = (i: number) => view.getUint16(t.offset + 12 + i * 2);
  expect(at(0)).toBe(0);
  expect(at(n - 1)).toBe(65535);
  // Point 511 is 511/1023 = 0.4995; sRGB decodes it to about 0.2140 linear.
  expect(at(511) / 65535).toBeCloseTo(((511 / 1023 + 0.055) / 1.055) ** 2.4, 4);
  expect(tags().get('gTRC')).toEqual(t);
  expect(tags().get('bTRC')).toEqual(t);
});

test('each call gives a copy: changing one does not change the next', () => {
  const a = srgbProfile();
  a[0] = 0xff;
  expect(srgbProfile()[0]).toBe(p[0]);
});
