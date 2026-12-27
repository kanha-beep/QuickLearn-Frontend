const cachedValues = new Map();
const pendingRequests = new Map();
const CACHE_TTL_MS = 60_000;
const STORAGE_PREFIX = "chaptrview:request-cache:";

const getStorageKey = (key) => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const userId = user?._id || user?.id || user?.email;
    return `${STORAGE_PREFIX}${userId || "anonymous"}:${key}`;
  } catch {
    return `${STORAGE_PREFIX}anonymous:${key}`;
  }
};

const readPersistentValue = (key) => {
  try {
    const stored = localStorage.getItem(getStorageKey(key));
    if (!stored) return undefined;

    const parsed = JSON.parse(stored);
    // Axios responses contain request/config objects that are not useful to
    // cache. Persist only the response body and restore the shape consumers use.
    return parsed?.hasData ? { data: parsed.data } : parsed?.value;
  } catch {
    return undefined;
  }
};

const writePersistentValue = (key, value) => {
  try {
    const hasData = Boolean(value && typeof value === "object" && "data" in value);
    localStorage.setItem(
      getStorageKey(key),
      JSON.stringify({ hasData, [hasData ? "data" : "value"]: hasData ? value.data : value }),
    );
  } catch {
    // The in-memory cache still works if device storage is unavailable/full.
  }
};

const removePersistentValue = (key) => {
  try {
    localStorage.removeItem(getStorageKey(key));
  } catch {
    // Ignore storage errors; invalidation still applies to the in-memory cache.
  }
};

export const getCachedRequest = (key, request) => {
  const cached = cachedValues.get(key);
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.value);

  const persisted = readPersistentValue(key);
  if (persisted !== undefined) {
    cachedValues.set(key, { value: persisted, expiresAt: Date.now() + CACHE_TTL_MS });
    return Promise.resolve(persisted);
  }

  if (!pendingRequests.has(key)) {
    const pending = request()
      .then((value) => {
        cachedValues.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
        writePersistentValue(key, value);
        return value;
      })
      .finally(() => pendingRequests.delete(key));
    pendingRequests.set(key, pending);
  }
  return pendingRequests.get(key);
};

export const invalidateCachedRequests = (keyPrefix) => {
  for (const key of cachedValues.keys()) {
    if (key.startsWith(keyPrefix)) cachedValues.delete(key);
  }

  try {
    const storageKeys = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const storageKey = localStorage.key(index);
      const cacheKey = storageKey?.slice(storageKey.indexOf(":", STORAGE_PREFIX.length) + 1);
      if (
        storageKey?.startsWith(STORAGE_PREFIX) &&
        (cacheKey === keyPrefix || cacheKey?.startsWith(`${keyPrefix}:`))
      ) {
        storageKeys.push(storageKey);
      }
    }
    storageKeys.forEach((storageKey) => localStorage.removeItem(storageKey));
  } catch {
    // Ignore storage errors; invalidation still applies to the in-memory cache.
  }
};

export const invalidateCachedRequest = (key) => {
  cachedValues.delete(key);
  removePersistentValue(key);
};
