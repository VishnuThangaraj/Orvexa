export interface GridLayoutInput {
  width: number;
  height: number;
  count: number;
  gap?: number;
  targetAspectRatio?: number;
  minTileWidth?: number;
  minTileHeight?: number;
}

export interface GridLayoutResult {
  cols: number;
  rows: number;
  tileWidth: number;
  tileHeight: number;
  isScrollable: boolean;
}

/**
 * Computes optimal grid columns, rows, and uniform tile dimensions for a video
 * stage so tiles maximize usable area without vertical clipping.
 */
export function computeMeetGridLayout({
  width,
  height,
  count,
  gap = 12,
  targetAspectRatio = 16 / 9,
  minTileWidth = 160,
  minTileHeight = 90,
}: GridLayoutInput): GridLayoutResult {
  if (width <= 0 || height <= 0 || count <= 0) {
    return {
      cols: 1,
      rows: 1,
      tileWidth: 0,
      tileHeight: 0,
      isScrollable: false,
    };
  }

  const isLandscapeDesktop = width >= 640 && width >= height;

  let best: {
    cols: number;
    rows: number;
    tileWidth: number;
    tileHeight: number;
    score: number;
  } | null = null;

  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const availableW = width - gap * (cols - 1);
    const availableH = height - gap * (rows - 1);

    if (availableW <= 0 || availableH <= 0) {
      continue;
    }

    const maxTileW = availableW / cols;
    const maxTileH = availableH / rows;
    const tileWidth = Math.floor(Math.min(maxTileW, maxTileH * targetAspectRatio));
    const tileHeight = Math.floor(tileWidth / targetAspectRatio);

    if (tileWidth <= 0 || tileHeight <= 0) {
      continue;
    }

    let score = tileWidth * tileHeight;
    // Prefer side-by-side over stacked columns for 2+ participants on wide landscape screens
    if (isLandscapeDesktop && count >= 2 && cols === 1 && availableW / 2 >= minTileWidth) {
      score *= 0.8;
    }

    if (!best || score > best.score) {
      best = { cols, rows, tileWidth, tileHeight, score };
    }
  }

  if (!best) {
    const cols = Math.max(1, Math.min(count, Math.floor((width + gap) / (minTileWidth + gap))));
    const rows = Math.ceil(count / cols);
    const tileWidth = Math.max(minTileWidth, Math.floor((width - gap * (cols - 1)) / cols));
    const tileHeight = Math.floor(tileWidth / targetAspectRatio);
    return {
      cols,
      rows,
      tileWidth,
      tileHeight,
      isScrollable: true,
    };
  }

  if (best.tileWidth < minTileWidth || best.tileHeight < minTileHeight) {
    const cols = Math.max(1, Math.min(count, Math.floor((width + gap) / (minTileWidth + gap))));
    const rows = Math.ceil(count / cols);
    const tileWidth = Math.max(minTileWidth, Math.floor((width - gap * (cols - 1)) / cols));
    const tileHeight = Math.floor(tileWidth / targetAspectRatio);
    return {
      cols,
      rows,
      tileWidth,
      tileHeight,
      isScrollable: true,
    };
  }

  return {
    cols: best.cols,
    rows: best.rows,
    tileWidth: best.tileWidth,
    tileHeight: best.tileHeight,
    isScrollable: false,
  };
}

/**
 * Splits a list of items into balanced rows of up to `cols` items so the final
 * row can be centered horizontally when `items.length % cols !== 0`.
 */
export function chunkTilesIntoRows<T>(items: T[], cols: number): T[][] {
  if (items.length === 0) return [];
  const safeCols = Math.max(1, cols);
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += safeCols) {
    rows.push(items.slice(i, i + safeCols));
  }
  return rows;
}
