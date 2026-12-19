// Account for rounding across multiple gaps without shrinking the text.
export function compression(full: number, minimum: number, available: number) {
  return Math.min(1, (full - available + 1) / (full - minimum));
}
