export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export function cosineDistance(a: number[], b: number[]): number {
  return 1 - cosineSimilarity(a, b);
}

export type KMeansResult = {
  assignments: number[];
  centroids: number[][];
  clusterSizes: number[];
};

// Seeded PRNG (mulberry32) — deterministic random sequence from a single
// 32-bit seed. Same seed always produces the same cluster assignments.
function createRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Derive a stable 32-bit seed from a string (e.g. survey ID).
// Simple hash — doesn't need to be cryptographic, just deterministic.
function hashSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return hash;
}

// k-means++ initialization: pick initial centroids spread apart.
// Uses the seeded RNG so the same data always produces the same centroids.
function initCentroids(
  vectors: number[][],
  k: number,
  rng: () => number,
): number[][] {
  const n = vectors.length;
  const centroids: number[][] = [vectors[Math.floor(rng() * n)]];

  for (let c = 1; c < k; c++) {
    const distances = vectors.map((v) => {
      let minDist = Infinity;
      for (const centroid of centroids) {
        minDist = Math.min(minDist, cosineDistance(v, centroid));
      }
      return minDist;
    });

    // Weighted random selection proportional to distance²
    const weights = distances.map((d) => d * d);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let r = rng() * totalWeight;
    let idx = 0;
    for (let i = 0; i < n; i++) {
      r -= weights[i];
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    centroids.push(vectors[idx]);
  }

  return centroids;
}

function normalizeCentroid(centroid: number[]): number[] {
  let norm = 0;
  for (let i = 0; i < centroid.length; i++) {
    norm += centroid[i] * centroid[i];
  }
  norm = Math.sqrt(norm);
  if (norm === 0) return centroid;
  return centroid.map((v) => v / norm);
}

export function kMeansCosine(
  vectors: number[][],
  k: number,
  maxIter = 50,
  seed = "default",
): KMeansResult {
  const n = vectors.length;
  const dims = vectors[0].length;

  if (k >= n) {
    // Degenerate case: each vector is its own cluster
    return {
      assignments: vectors.map((_, i) => i),
      centroids: vectors.slice(),
      clusterSizes: vectors.map(() => 1),
    };
  }

  const rng = createRng(hashSeed(seed));
  let centroids = initCentroids(vectors, k, rng);
  let assignments = new Array<number>(n).fill(0);

  for (let iter = 0; iter < maxIter; iter++) {
    // Assignment step: assign each vector to nearest centroid
    const newAssignments = new Array<number>(n);
    for (let i = 0; i < n; i++) {
      let bestCluster = 0;
      let bestSim = -Infinity;
      for (let c = 0; c < k; c++) {
        const sim = cosineSimilarity(vectors[i], centroids[c]);
        if (sim > bestSim) {
          bestSim = sim;
          bestCluster = c;
        }
      }
      newAssignments[i] = bestCluster;
    }

    // Check convergence
    let changed = false;
    for (let i = 0; i < n; i++) {
      if (newAssignments[i] !== assignments[i]) {
        changed = true;
        break;
      }
    }
    assignments = newAssignments;
    if (!changed) break;

    // Update step: recompute centroids as mean of assigned vectors
    const sums: number[][] = Array.from({ length: k }, () =>
      new Array<number>(dims).fill(0),
    );
    const counts = new Array<number>(k).fill(0);

    for (let i = 0; i < n; i++) {
      const c = assignments[i];
      counts[c]++;
      for (let d = 0; d < dims; d++) {
        sums[c][d] += vectors[i][d];
      }
    }

    centroids = sums.map((sum, c) => {
      if (counts[c] === 0) return centroids[c]; // keep old centroid if empty
      const mean = sum.map((v) => v / counts[c]);
      return normalizeCentroid(mean);
    });
  }

  const clusterSizes = new Array<number>(k).fill(0);
  for (const a of assignments) {
    clusterSizes[a]++;
  }

  return { assignments, centroids, clusterSizes };
}
