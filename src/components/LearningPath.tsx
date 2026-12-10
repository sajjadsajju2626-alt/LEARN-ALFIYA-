import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Crown,
  Lock,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { Lesson, Unit, UpcomingUnitPreview } from '../types/alfiyyah';
import { ALL_LESSONS, UNITS, UPCOMING_UNITS } from '../data/curriculum';

interface LearningPathProps {
  completedLessons: string[];
  lessonBestAccuracy: Record<string, number>;
  unlockAllMode: boolean;
  onStartLesson: (lesson: Lesson) => void;
  onOpenSummary: (unit: Unit, pendingLesson?: Lesson) => void;
  onOpenUpcomingPreview: (preview: UpcomingUnitPreview) => void;
}

const NODE_OFFSETS = [0, -34, -52, -20, 32, 0];

export const LearningPath: React.FC<LearningPathProps> = ({
  completedLessons,
  lessonBestAccuracy,
  unlockAllMode,
  onStartLesson,
  onOpenSummary,
  onOpenUpcomingPreview,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const isLessonUnlocked = (lesson: Lesson): boolean => {
    if (unlockAllMode) return true;
    const globalIdx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
    if (globalIdx <= 0) return true;
    const prevLesson = ALL_LESSONS[globalIdx - 1];
    return completedLessons.includes(prevLesson.id);
  };

  // Find the very first unlocked, uncompleted lesson to mark as primary focus
  const nextActiveLessonId = (() => {
    for (const l of ALL_LESSONS) {
      if (!completedLessons.includes(l.id) && isLessonUnlocked(l)) {
        return l.id;
      }
    }
    return ALL_LESSONS[0]?.id ?? null;
  })();

  const getUnitHeaderStyles = (accent: Unit['accentColor']) => {
    if (accent === 'teal') {
      return {
        banner:
          'bg-teal-700 text-white border-teal-800 dark:bg-teal-900/90 dark:border-teal-800',
        btn: 'bg-teal-800/70 hover:bg-teal-900/80 text-white border-teal-500/40',
        nodeActive:
          'bg-teal-600 border-teal-800 text-white hover:bg-teal-500 ring-teal-500/25',
      };
    }
    if (accent === 'amber') {
      return {
        banner:
          'bg-amber-600 text-white border-amber-700 dark:bg-amber-900/90 dark:border-amber-800',
        btn: 'bg-amber-700/80 hover:bg-amber-800/90 text-white border-amber-400/40',
        nodeActive:
          'bg-amber-500 border-amber-700 text-white hover:bg-amber-400 ring-amber-500/25',
      };
    }
    if (accent === 'indigo') {
      return {
        banner:
          'bg-indigo-700 text-white border-indigo-800 dark:bg-indigo-900/90 dark:border-indigo-800',
        btn: 'bg-indigo-800/75 hover:bg-indigo-900/85 text-white border-indigo-400/40',
        nodeActive:
          'bg-indigo-600 border-indigo-800 text-white hover:bg-indigo-500 ring-indigo-500/25',
      };
    }
    if (accent === 'rose') {
      return {
        banner:
          'bg-rose-700 text-white border-rose-800 dark:bg-rose-900/90 dark:border-rose-800',
        btn: 'bg-rose-800/75 hover:bg-rose-900/85 text-white border-rose-400/40',
        nodeActive:
          'bg-rose-600 border-rose-800 text-white hover:bg-rose-500 ring-rose-500/25',
      };
    }
    if (accent === 'violet') {
      return {
        banner:
          'bg-violet-700 text-white border-violet-800 dark:bg-violet-900/90 dark:border-violet-800',
        btn: 'bg-violet-800/75 hover:bg-violet-900/85 text-white border-violet-400/40',
        nodeActive:
          'bg-violet-600 border-violet-800 text-white hover:bg-violet-500 ring-violet-500/25',
      };
    }
    return {
      banner:
        'bg-emerald-700 text-white border-emerald-800 dark:bg-emerald-900/90 dark:border-emerald-800',
      btn: 'bg-emerald-800/70 hover:bg-emerald-900/80 text-white border-emerald-500/40',
      nodeActive:
        'bg-emerald-600 border-emerald-800 text-white hover:bg-emerald-500 ring-emerald-500/25',
    };
  };

  return (
    <div className="space-y-10 pb-8">
      {UNITS.map((unit) => {
        const styles = getUnitHeaderStyles(unit.accentColor);
        const unitCompletedCount = unit.lessons.filter((l) =>
          completedLessons.includes(l.id)
        ).length;

        return (
          <section key={unit.id} aria-labelledby={`unit-heading-${unit.id}`} className="space-y-7">
            {/* Unit Bab Header Banner */}
            <div
              className={`rounded-3xl border border-b-4 p-5 sm:p-6 ${styles.banner}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/85 font-medium">
                    <span>യൂണിറ്റ് {unit.order}</span>
                    <span aria-hidden="true">·</span>
                    <span>{unit.baytRange}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {unitCompletedCount}/{unit.lessons.length} പൂർത്തിയായി
                    </span>
                  </div>
                  <h2
                    id={`unit-heading-${unit.id}`}
                    dir="rtl"
                    className="font-arabic text-2xl sm:text-3xl font-bold text-white text-right sm:text-left"
                  >
                    {unit.titleAr}
                  </h2>
                  <p className="text-sm sm:text-base font-semibold text-white/95">
                    {unit.titleMl}
                  </p>
                  <p className="text-xs text-white/80 leading-relaxed max-w-xl">
                    {unit.subtitleMl}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenSummary(unit)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[46px] rounded-2xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${styles.btn}`}
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>خلاصة الباب · നിയമ സംഗ്രഹം</span>
                </button>
              </div>
            </div>

            {/* Vertical Winding Lesson Path */}
            <div className="relative flex flex-col items-center gap-6 py-2">
              {unit.lessons.map((lesson, idx) => {
                const isCompleted = completedLessons.includes(lesson.id);
                const unlocked = isLessonUnlocked(lesson);
                const isNextActive = lesson.id === nextActiveLessonId;
                const isSelected = selectedLessonId === lesson.id;
                const offset = NODE_OFFSETS[idx % NODE_OFFSETS.length];
                const bestAcc = lessonBestAccuracy[lesson.id];

                return (
                  <div
                    key={lesson.id}
                    className="w-full flex flex-col items-center"
                  >
                    <div
                      className="relative flex flex-col items-center transition-transform"
                      style={{ transform: `translateX(${offset}px)` }}
                    >
                      {isNextActive && (
                        <div className="mb-2 px-3 py-1 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-sm whitespace-nowrap">
                          ഇവിടെ തുടങ്ങാം
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (!unlocked) return;
                          setSelectedLessonId((prev) =>
                            prev === lesson.id ? null : lesson.id
                          );
                        }}
                        disabled={!unlocked}
                        aria-label={`${lesson.titleMl} (${lesson.baytRangeLabel})`}
                        className={`relative h-20 w-20 rounded-full border-b-[6px] flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 ${
                          isCompleted
                            ? 'bg-emerald-600 border-emerald-800 text-white hover:bg-emerald-500 active:border-b-0 active:translate-y-1 cursor-pointer'
                            : unlocked
                            ? lesson.isBoss
                              ? 'bg-amber-500 border-amber-700 text-white hover:bg-amber-400 active:border-b-0 active:translate-y-1 ring-8 ring-amber-500/20 cursor-pointer'
                              : `${styles.nodeActive} active:border-b-0 active:translate-y-1 ring-8 cursor-pointer`
                            : 'bg-slate-200 border-slate-300 text-slate-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        {isCompleted ? (
                          lesson.isBoss ? (
                            <Crown className="h-9 w-9" />
                          ) : (
                            <Check className="h-9 w-9 stroke-[3]" />
                          )
                        ) : !unlocked ? (
                          <Lock className="h-7 w-7" />
                        ) : lesson.isBoss ? (
                          <Crown className="h-9 w-9" />
                        ) : (
                          <Star className="h-8 w-8 fill-current" />
                        )}
                      </button>

                      {/* Clean unboxed node caption */}
                      <div className="mt-2.5 text-center max-w-[220px]">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {lesson.titleMl}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {lesson.baytRangeLabel}
                          {bestAcc !== undefined ? ` · ${bestAcc}%` : ` · +${lesson.xpReward} XP`}
                        </p>
                      </div>
                    </div>

                    {/* Expanded Action Card for Selected Lesson */}
                    {isSelected && unlocked && (
                      <div className="mt-4 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-lg animate-pop">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div>
                            <p dir="rtl" className="font-arabic text-xl font-bold text-emerald-700 dark:text-emerald-400 text-right sm:text-left">
                              {lesson.titleAr}
                            </p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {lesson.titleMl}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                              {lesson.questions.length} ഇന്ററാക്ടീവ് ഘട്ടങ്ങൾ · +{lesson.xpReward} XP
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => onOpenSummary(unit, lesson)}
                            className="min-h-[46px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="h-4 w-4 shrink-0" />
                            <span>നിയമ സംഗ്രഹം കാണുക</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartLesson(lesson)}
                            className="min-h-[46px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <Play className="h-4 w-4 fill-current shrink-0" />
                            <span>{isCompleted ? 'വീണ്ടും പരിശീലിക്കാം' : 'പാഠം തുടങ്ങാം'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Lockable Preview Section for Upcoming Babs */}
      <section aria-labelledby="upcoming-babs-heading" className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            വരാനിരിക്കുന്ന അധ്യായങ്ങൾ · അൽഫിയ്യത്തു ഇബ്നു മാലിക്
          </p>
          <h2 id="upcoming-babs-heading" className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            അടുത്ത ബാബുകൾ (പ്രിവ്യൂ)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {UPCOMING_UNITS.map((up) => (
            <button
              key={up.id}
              type="button"
              onClick={() => onOpenUpcomingPreview(up)}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  യൂണിറ്റ് {up.order} · ഉടൻ വരുന്നു
                </span>
                <Lock className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors shrink-0" />
              </div>
              <p dir="rtl" className="font-arabic text-xl font-bold text-slate-800 dark:text-slate-200 text-right">
                {up.titleAr}
              </p>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">
                {up.titleMl}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {up.descriptionMl}
              </p>
              <div className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ആദ്യ ബൈത്ത് കാണുക</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
