import test from "node:test";
import assert from "node:assert/strict";
import {
  getFileTypeInfo,
  inferMimeTypeFromFilename,
} from "../src/modules/drive/utils/drive.utils.ts";

test("getFileTypeInfo detects images when mimeType is missing or application/octet-stream", () => {
  for (const filename of [
    "photo.png",
    "avatar.JPG",
    "banner.webp",
    "vector.svg",
    "shot.avif",
    "icon.ico",
    "camera.heic",
  ]) {
    assert.equal(getFileTypeInfo(null, filename).category, "image");
    assert.equal(getFileTypeInfo("", filename).category, "image");
    assert.equal(
      getFileTypeInfo("application/octet-stream", filename).category,
      "image",
    );
  }

  assert.equal(getFileTypeInfo("image/png", "no-extension").category, "image");
  assert.equal(
    getFileTypeInfo("application/octet-stream", "archive.zip").category,
    "archive",
  );
  assert.equal(
    getFileTypeInfo("application/octet-stream", "notes.pdf").category,
    "pdf",
  );
  assert.equal(
    getFileTypeInfo("application/octet-stream", "unknown.bin").category,
    "file",
  );
});

test("inferMimeTypeFromFilename resolves common image and pdf extensions", () => {
  assert.equal(inferMimeTypeFromFilename("diagram.svg"), "image/svg+xml");
  assert.equal(inferMimeTypeFromFilename("photo.jpeg"), "image/jpeg");
  assert.equal(inferMimeTypeFromFilename("unknown.xyz"), null);
});
