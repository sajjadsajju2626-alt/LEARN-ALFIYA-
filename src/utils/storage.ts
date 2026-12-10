import { UserProgress } from '../types/alfiyyah';

export const STORAGE_KEY = 'alfiyyah_malayalam_progress_v1';
export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 15 * 60 * 1000; // 15 minutes per heart

export function getTodayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProgress(): UserProgress {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    hearts: MAX_HEARTS,
    lastHeartLossTime: null,
    completedLessons: [],
    lessonBestAccuracy: {},
    mistakes: [],
    soundEnabled: true,
    unlockAllMode: false,
    theme: prefersDark ? 'dark' : 'light',
  };
}

export function applyHeartRegen(progress: UserProgress): UserProgress {
  if (progress.hearts >= MAX_HEARTS || !progress.lastHeartLossTime) {
    return { ...progress, hearts: Math.min(MAX_HEARTS, Math.max(0, progress.hearts)) };
  }
  const elapsed = Date.now() - progress.lastHeartLossTime;
  const gained = Math.floor(elapsed / HEART_REGEN_MS);
  if (gained <= 0) return progress;

  const newHearts = Math.min(MAX_HEARTS, progress.hearts + gained);
  return {
    ...progress,
    hearts: newHearts,
    lastHeartLossTime: newHearts >= MAX_HEARTS ? null : progress.lastHeartLossTime + gained * HEART_REGEN_MS,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = createDefaultProgress();

    const merged: UserProgress = {
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : base.xp,
      streak: typeof parsed.streak === 'number' && parsed.streak >= 0 ? parsed.streak : base.streak,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      hearts: typeof parsed.hearts === 'number' ? Math.min(MAX_HEARTS, Math.max(0, parsed.hearts)) : MAX_HEARTS,
      lastHeartLossTime: typeof parsed.lastHeartLossTime === 'number' ? parsed.lastHeartLossTime : null,
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons.filter((x): x is string => typeof x === 'string')
        : [],
      lessonBestAccuracy:
        parsed.lessonBestAccuracy && typeof parsed.lessonBestAccuracy === 'object'
          ? parsed.lessonBestAccuracy
          : {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 60) : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      unlockAllMode: typeof parsed.unlockAllMode === 'boolean' ? parsed.unlockAllMode : false,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : base.theme,
    };

    // Validate streak continuity
    const today = getTodayDateStr();
    const yesterday = getYesterdayDateStr();
    if (merged.lastActiveDate && merged.lastActiveDate !== today && merged.lastActiveDate !== yesterday) {
      merged.streak = 0;
    }

    return applyHeartRegen(merged);
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function updateStreakOnCompletion(progress: UserProgress): { streak: number; lastActiveDate: string } {
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();

  if (progress.lastActiveDate === today) {
    return { streak: Math.max(1, progress.streak), lastActiveDate: today };
  }
  if (progress.lastActiveDate === yesterday) {
    return { streak: progress.streak + 1, lastActiveDate: today };
  }
  return { streak: 1, lastActiveDate: today };
}

export function validateImportedProgress(jsonString: string): { ok: true; data: UserProgress } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'സാധുവായ JSON ഡാറ്റയല്ല.' };
    }
    if (typeof parsed.xp !== 'number' || !Array.isArray(parsed.completedLessons)) {
      return { ok: false, error: 'അൽഫിയ പുരോഗതി ഫയലിന്റെ ഘടന ശരിയല്ല (xp, completedLessons കാണുന്നില്ല).' };
    }
    const base = createDefaultProgress();
    const cleaned: UserProgress = {
      ...base,
      xp: Math.max(0, Math.floor(parsed.xp)),
      streak: typeof parsed.streak === 'number' ? Math.max(0, Math.floor(parsed.streak)) : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      hearts: typeof parsed.hearts === 'number' ? Math.min(MAX_HEARTS, Math.max(0, parsed.hearts)) : MAX_HEARTS,
      lastHeartLossTime: typeof parsed.lastHeartLossTime === 'number' ? parsed.lastHeartLossTime : null,
      completedLessons: parsed.completedLessons.filter((x: unknown): x is string => typeof x === 'string'),
      lessonBestAccuracy:
        parsed.lessonBestAccuracy && typeof parsed.lessonBestAccuracy === 'object'
          ? parsed.lessonBestAccuracy
          : {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 60) : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      unlockAllMode: typeof parsed.unlockAllMode === 'boolean' ? parsed.unlockAllMode : false,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : base.theme,
    };
    return { ok: true, data: cleaned };
  } catch {
    return { ok: false, error: 'JSON വായിക്കാൻ കഴിഞ്ഞില്ല. ഫയൽ പരിശോധിക്കുക.' };
  }
}
