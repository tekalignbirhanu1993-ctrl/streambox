const PROFILE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidProfileId(value) {
  return typeof value === "string" && PROFILE_ID_PATTERN.test(value);
}

export function isValidWatchHistory(value) {
  return (
    isRecord(value) &&
    Object.entries(value).every(
      ([movieId, progress]) =>
        /^[1-9]\d*$/.test(movieId) &&
        Number.isSafeInteger(Number(movieId)) &&
        Number.isSafeInteger(progress) &&
        progress >= 0 &&
        progress <= 100
    )
  );
}

export function isValidWatchlist(value) {
  return (
    Array.isArray(value) &&
    value.every((movieId) => Number.isSafeInteger(movieId) && movieId > 0)
  );
}

export function readStoredString(storageHost, key, fallback, isValid) {
  let value;
  try {
    value = storageHost.localStorage.getItem(key);
  } catch (error) {
    console.warn(`Could not read browser storage key "${key}".`, error);
    return fallback;
  }

  if (value === null) {
    return fallback;
  }

  if (!isValid(value)) {
    console.warn(`Ignoring invalid browser storage key "${key}".`);
    return fallback;
  }

  return value;
}

export function readStoredValue(storageHost, key, fallback, isValid) {
  let rawValue;
  try {
    rawValue = storageHost.localStorage.getItem(key);
  } catch (error) {
    console.warn(`Could not read browser storage key "${key}".`, error);
    return fallback;
  }

  if (rawValue === null) {
    return fallback;
  }

  let value;
  try {
    value = JSON.parse(rawValue);
  } catch (error) {
    console.warn(`Ignoring malformed browser storage key "${key}".`, error);
    return fallback;
  }

  if (!isValid(value)) {
    console.warn(`Ignoring invalid browser storage key "${key}".`);
    return fallback;
  }

  return value;
}

export function writeStoredValue(storageHost, key, value) {
  try {
    storageHost.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Could not write browser storage key "${key}".`, error);
  }
}
