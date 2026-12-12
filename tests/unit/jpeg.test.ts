import { expect, test } from 'vitest';
import { setJpegDpi, setJpegIcc } from '../../src/export/jpeg';

// SOI, then a JFIF APP0 segment at 72 dpi (units 1, density 0x0048), then the start of DQT.
const JFIF_72 = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00,
  0xff, 0xdb,
]);
// SOI, then DQT at once: no APP0 segment.
const NO_APP0 = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x43, 0x00]);

test('setJpegDpi on a JFIF header sets bytes 13 to 17 to 01 01 2C 01 2C and keeps the length', () => {
  const out = setJpegDpi(JFIF_72, 300);
  expect([...out.subarray(13, 18)]).toEqual([0x01, 0x01, 0x2c, 0x01, 0x2c]);
  expect(out.length).toBe(JFIF_72.length);
  expect([...out.subarray(18)]).toEqual([...JFIF_72.subarray(18)]);
  // The input is not changed.
  expect(JFIF_72[15]).toBe(0x48);
});

test('setJpegDpi without APP0 inserts a JFIF segment after SOI, 18 bytes longer', () => {
  const out = setJpegDpi(NO_APP0, 300);
  expect(out.length).toBe(NO_APP0.length + 18);
  expect([...out.subarray(0, 4)]).toEqual([0xff, 0xd8, 0xff, 0xe0]);
  expect(new TextDecoder().decode(out.subarray(6, 10))).toBe('JFIF');
  expect([...out.subarray(13, 18)]).toEqual([0x01, 0x01, 0x2c, 0x01, 0x2c]);
  expect([...out.subarray(20)]).toEqual([...NO_APP0.subarray(2)]);
});

test('setJpegDpi refuses bytes that are not a JPEG file', () => {
  expect(() => setJpegDpi(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 300)).toThrow();
});

const ICC = [...'ICC_PROFILE'].map((c) => c.charCodeAt(0)).concat(0);
const app2Icc = (profile: number[]) => {
  const length = 2 + ICC.length + 2 + profile.length;
  return [0xff, 0xe2, length >> 8, length & 0xff, ...ICC, 1, 1, ...profile];
};
// A short SOS header, scan bytes with a stuffed FF 00, then EOI.
const SCAN = [0xff, 0xda, 0x00, 0x04, 0x01, 0x02, 0x11, 0x22, 0x33, 0xff, 0x00, 0x44, 0xff, 0xd9];
const DQT = [0xff, 0xdb, 0x00, 0x04, 0xaa, 0xbb];
// What a browser writes: SOI, JFIF APP0 at 72 dpi, the compact "sRGB" ICC segment, DQT, scan.
const CHROME = new Uint8Array([...JFIF_72.subarray(0, 20), ...app2Icc([0x63, 0x68, 0x72, 0x6f, 0x6d, 0x65]), ...DQT, ...SCAN]);
const NEW_PROFILE = new Uint8Array([0x6e, 0x65, 0x77, 0x21]);

/** Each marker segment before SOS as [marker, payload]. */
function segments(bytes: Uint8Array): [number, Uint8Array][] {
  const out: [number, Uint8Array][] = [];
  let i = 2;
  while (bytes[i] === 0xff && bytes[i + 1] !== 0xda) {
    const end = i + 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
    out.push([bytes[i + 1], bytes.subarray(i + 4, end)]);
    i = end;
  }
  return out;
}
const iccSegments = (bytes: Uint8Array) =>
  segments(bytes).filter(([m, payload]) => m === 0xe2 && ICC.every((b, k) => payload[k] === b));
const tail = (bytes: Uint8Array) => [...bytes.subarray(bytes.length - SCAN.length)];

test('setJpegIcc replaces the browser ICC segment with exactly one segment holding the new profile', () => {
  const out = setJpegIcc(CHROME, NEW_PROFILE);
  const icc = iccSegments(out);
  expect(icc).toHaveLength(1);
  const payload = icc[0][1];
  expect([payload[12], payload[13]]).toEqual([1, 1]);
  expect([...payload.subarray(14)]).toEqual([...NEW_PROFILE]);
  // The APP0 segment stays first, the ICC segment follows it, then DQT; the scan is byte for byte.
  expect(segments(out).map(([m]) => m)).toEqual([0xe0, 0xe2, 0xdb]);
  expect(tail(out)).toEqual(SCAN);
  // The input is not changed.
  expect(iccSegments(CHROME)[0][1].subarray(14)[0]).toBe(0x63);
});

test('setJpegIcc removes every ICC segment, also one split into two chunks', () => {
  const twoChunks = new Uint8Array([...JFIF_72.subarray(0, 20), ...app2Icc([1, 2]), ...app2Icc([3, 4]), ...DQT, ...SCAN]);
  const out = setJpegIcc(twoChunks, NEW_PROFILE);
  expect(iccSegments(out)).toHaveLength(1);
  expect(segments(out).map(([m]) => m)).toEqual([0xe0, 0xe2, 0xdb]);
});

test('setJpegIcc without APP0 puts the ICC segment right after SOI', () => {
  const out = setJpegIcc(new Uint8Array([0xff, 0xd8, ...DQT, ...SCAN]), NEW_PROFILE);
  expect([...out.subarray(0, 4)]).toEqual([0xff, 0xd8, 0xff, 0xe2]);
  expect(tail(out)).toEqual(SCAN);
});

test('setJpegDpi then setJpegIcc gives 300 dpi in the JFIF segment and one ICC segment after it', () => {
  const out = setJpegIcc(setJpegDpi(CHROME, 300), NEW_PROFILE);
  expect([...out.subarray(13, 18)]).toEqual([0x01, 0x01, 0x2c, 0x01, 0x2c]);
  expect(iccSegments(out)).toHaveLength(1);
  expect(tail(out)).toEqual(SCAN);
});

test('setJpegIcc refuses bytes that are not a JPEG file', () => {
  expect(() => setJpegIcc(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), NEW_PROFILE)).toThrow();
});
