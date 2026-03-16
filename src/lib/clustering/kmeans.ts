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

function randInt(max: number): number {
  return Math.floor(Math.random() * max);
}

// k-means++ initialization: pick initial centroids spread apart
function initCentroids(vectors: number[][], k: number): number[][] {
  const n = vectors.length;
  const centroids: number[][] = [vectors[randInt(n)]];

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
    let r = Math.random() * totalWeight;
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

  let centroids = initCentroids(vectors, k);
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
