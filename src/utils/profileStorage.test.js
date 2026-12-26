import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isValidWatchHistory,
  isValidWatchlist,
  isValidProfileId,
  readStoredString,
  readStoredValue,
} from "./profileStorage.js";

function createStorageHost(values) {
  return {
    localStorage: {
      getItem(key) {
        return Object.hasOwn(values, key) ? values[key] : null;
      },
    },
  };
}

test("validates persisted watch history and watchlists", () => {
  assert.equal(isValidWatchHistory({ 1: 0, 2: 100 }), true);
  assert.equal(isValidWatchHistory([]), false);
  assert.equal(isValidWatchHistory({ 1: 101 }), false);
  assert.equal(isValidWatchHistory({ invalid: 25 }), false);

  assert.equal(isValidWatchlist([1, 2]), true);
  assert.equal(isValidWatchlist([1, "2"]), false);
  assert.equal(isValidWatchlist([0]), false);
});

test("returns the fallback for malformed or invalid stored values", () => {
  const fallback = {};
  const originalWarn = console.warn;
  console.warn = () => {};

  try {
    assert.deepEqual(
      readStoredValue(
        createStorageHost({ history: "{broken" }),
        "history",
        fallback,
        isValidWatchHistory
      ),
      fallback
    );
    assert.deepEqual(
      readStoredValue(
        createStorageHost({ history: '{"1":101}' }),
        "history",
        fallback,
        isValidWatchHistory
      ),
      fallback
    );
  } finally {
    console.warn = originalWarn;
  }
});

test("preserves existing plain-text profile IDs", () => {
  const profileId = "56691572-1af0-49fb-af03-266cb747e481";

  assert.equal(
    readStoredString(
      createStorageHost({ profile: profileId }),
      "profile",
      null,
      isValidProfileId
    ),
    profileId
  );
});
