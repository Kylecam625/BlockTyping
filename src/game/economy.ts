export function formatNumber(value: number): string {
  return Math.floor(value).toLocaleString("en-US");
}

export function computeNeighborhoods(housesBuilt: number): number {
  return Math.floor(housesBuilt / 10);
}

export function computeCities(housesBuilt: number): number {
  return Math.floor(housesBuilt / 100);
}
