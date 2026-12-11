export const STORAGE_VERSION = 2;

export const LOCAL_STORAGE_KEYS = {
  favorites: "tang_dynasty_favorites",
  poemFavorites: "tang_dynasty_poem_favorites",
  achievements: "tang_dynasty_achievements",
  bookmarks: "tang_dynasty_bookmarks",
  quizAchievements: "quiz_achievements",
} as const;

export const SESSION_STORAGE_KEYS = {
  demoMode: "tang_demo_mode",
  journeyStop: "bai-juyi-journey-stop",
} as const;

export const STORAGE_PREFIXES = {
  quizHint: "quiz_hint_shown_",
  quizSeen: "quiz_seen_",
  currentTopicSuffix: "-current-topic",
} as const;

export const getQuizHintKey = (buildingId: string) => `${STORAGE_PREFIXES.quizHint}${buildingId}`;
export const getQuizSeenKey = (buildingId: string) => `${STORAGE_PREFIXES.quizSeen}${buildingId}`;
export const getCurrentTopicKey = (buildingId: string) =>
  `${buildingId}${STORAGE_PREFIXES.currentTopicSuffix}`;

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

interface VersionedValue<T> {
  version: number;
  data: T;
}

function parseVersionedValue(value: string): unknown {
  const parsed: unknown = JSON.parse(value);
  if (
    parsed &&
    typeof parsed === "object" &&
    !Array.isArray(parsed) &&
    "data" in parsed
  ) {
    const value = parsed as Partial<VersionedValue<unknown>>;
    if (typeof value.version !== "number" || value.version < 1 || value.version > STORAGE_VERSION) {
      return undefined;
    }
    return value.data;
  }
  return parsed;
}

export function readStoredArray<T>(
  storage: KeyValueStorage,
  key: string,
  isValid: (value: unknown) => value is T,
): T[] | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = parseVersionedValue(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(isValid);
  } catch {
    return null;
  }
}

export function writeStoredValue<T>(
  storage: KeyValueStorage,
  key: string,
  data: T,
): void {
  try {
    const value: VersionedValue<T> = { version: STORAGE_VERSION, data };
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in privacy mode. UI state remains usable in memory.
  }
}

export function readStoredStringIds(
  storage: KeyValueStorage,
  key: string,
): string[] {
  const saved = readStoredArray(
    storage,
    key,
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
  return [...new Set(saved ?? [])];
}

export function mergeStoredRecords<T extends { id: string }>(
  defaults: readonly T[],
  saved: readonly T[] | null,
): T[] {
  if (!saved) return defaults.map((item) => ({ ...item }));

  const byId = new Map(saved.map((item) => [item.id, item]));
  return defaults.map((defaultItem) => ({
    ...defaultItem,
    ...(byId.get(defaultItem.id) ?? {}),
    id: defaultItem.id,
  }));
}

function removeMatchingKeys(
  storage: KeyValueStorage,
  matches: (key: string) => boolean,
): void {
  const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
    .filter((key): key is string => Boolean(key));

  keys.filter(matches).forEach((key) => storage.removeItem(key));
}

export function resetDemoState(
  local: KeyValueStorage = window.localStorage,
  session: KeyValueStorage = window.sessionStorage,
): void {
  Object.values(LOCAL_STORAGE_KEYS).forEach((key) => local.removeItem(key));
  removeMatchingKeys(local, (key) => key.startsWith(STORAGE_PREFIXES.quizHint));

  session.removeItem(SESSION_STORAGE_KEYS.journeyStop);
  removeMatchingKeys(
    session,
    (key) =>
      key.startsWith(STORAGE_PREFIXES.quizSeen) ||
      key.endsWith(STORAGE_PREFIXES.currentTopicSuffix),
  );
}

export function isDemoMode(): boolean {
  const queryEnabled = new URLSearchParams(window.location.search).get("demo") === "1";
  if (queryEnabled) {
    window.sessionStorage.setItem(SESSION_STORAGE_KEYS.demoMode, "1");
  }
  return queryEnabled || window.sessionStorage.getItem(SESSION_STORAGE_KEYS.demoMode) === "1";
}
