export interface ViewBox {
  height: number;
  minX: number;
  minY: number;
  width: number;
}

export function parseViewBox(viewBox: string): ViewBox {
  const [minX = Number.NaN, minY = Number.NaN, width = Number.NaN, height = Number.NaN] = viewBox
    .split(/[\s,]+/)
    .map(Number);

  return {
    height,
    minX,
    minY,
    width,
  };
}
