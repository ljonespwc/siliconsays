import type { FontSpec } from "./types";

const cache = new Map<string, ArrayBuffer>();

export async function loadFontsForTheme(
  specs: FontSpec[],
): Promise<{ name: string; data: ArrayBuffer; weight: 400 | 700 }[]> {
  const results = await Promise.all(
    specs.map(async (spec) => {
      let data = cache.get(spec.url);
      if (!data) {
        const res = await fetch(spec.url);
        if (!res.ok) {
          throw new Error(`Failed to load font ${spec.name}: HTTP ${res.status}`);
        }
        data = await res.arrayBuffer();
        if (!data.byteLength) {
          throw new Error(`Font ${spec.name} returned empty data`);
        }
        cache.set(spec.url, data);
      }
      return { name: spec.name, data, weight: spec.weight };
    }),
  );
  return results;
}
