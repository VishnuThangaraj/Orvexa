import test from "node:test";
import assert from "node:assert/strict";
import {
  computeMeetGridLayout,
  chunkTilesIntoRows,
} from "../src/modules/meet/utils/meetGridLayout.ts";

test("computeMeetGridLayout handles invalid or empty inputs safely", () => {
  assert.deepEqual(computeMeetGridLayout({ width: 0, height: 600, count: 4 }), {
    cols: 1,
    rows: 1,
    tileWidth: 0,
    tileHeight: 0,
    isScrollable: false,
  });
  assert.deepEqual(computeMeetGridLayout({ width: 1200, height: 700, count: 0 }), {
    cols: 1,
    rows: 1,
    tileWidth: 0,
    tileHeight: 0,
    isScrollable: false,
  });
});

test("computeMeetGridLayout fits 1..9 participants inside stage bounds with 16:9 ratio", () => {
  const width = 1232;
  const height = 608;
  const gap = 12;

  for (let count = 1; count <= 9; count++) {
    const layout = computeMeetGridLayout({ width, height, count, gap });
    assert.equal(layout.isScrollable, false);
    assert.ok(layout.cols >= 1 && layout.rows >= 1);
    assert.ok(layout.cols * layout.rows >= count);

    const totalWidth = layout.cols * layout.tileWidth + (layout.cols - 1) * gap;
    const totalHeight = layout.rows * layout.tileHeight + (layout.rows - 1) * gap;
    assert.ok(
      totalWidth <= width,
      `count=${count}: totalWidth ${totalWidth} exceeded ${width}`,
    );
    assert.ok(
      totalHeight <= height,
      `count=${count}: totalHeight ${totalHeight} exceeded ${height}`,
    );
  }
});

test("computeMeetGridLayout places 2 participants side-by-side on desktop and stacked on portrait mobile", () => {
  const desktop = computeMeetGridLayout({ width: 1232, height: 608, count: 2, gap: 12 });
  assert.equal(desktop.cols, 2);
  assert.equal(desktop.rows, 1);

  const mobile = computeMeetGridLayout({ width: 360, height: 640, count: 2, gap: 8 });
  assert.equal(mobile.cols, 1);
  assert.equal(mobile.rows, 2);
});

test("computeMeetGridLayout adapts when side panel narrows stage width", () => {
  const fullStage = computeMeetGridLayout({ width: 1232, height: 608, count: 6, gap: 12 });
  assert.equal(fullStage.cols, 3);
  assert.equal(fullStage.rows, 2);

  const narrowedStage = computeMeetGridLayout({ width: 848, height: 608, count: 6, gap: 12 });
  assert.equal(narrowedStage.cols, 2);
  assert.equal(narrowedStage.rows, 3);
  assert.ok(
    narrowedStage.cols * narrowedStage.tileWidth + (narrowedStage.cols - 1) * 12 <= 848,
  );
  assert.ok(
    narrowedStage.rows * narrowedStage.tileHeight + (narrowedStage.rows - 1) * 12 <= 608,
  );
});

test("computeMeetGridLayout switches to scrollable mode when participant count exceeds readable threshold", () => {
  const layout = computeMeetGridLayout({ width: 640, height: 400, count: 25, gap: 8 });
  assert.equal(layout.isScrollable, true);
  assert.ok(layout.tileWidth >= 160);
});

test("chunkTilesIntoRows splits odd counts into balanced rows for centered alignment", () => {
  assert.deepEqual(chunkTilesIntoRows([1, 2, 3], 2), [[1, 2], [3]]);
  assert.deepEqual(chunkTilesIntoRows([1, 2, 3, 4, 5], 3), [
    [1, 2, 3],
    [4, 5],
  ]);
  assert.deepEqual(chunkTilesIntoRows([], 3), []);
});
