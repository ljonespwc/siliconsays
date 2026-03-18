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
        data = await res.arrayBuffer();
        cache.set(spec.url, data);
      }
      return { name: spec.name, data, weight: spec.weight };
    }),
  );
  return results;
}
