import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  Flame,
  Heart,
  Moon,
  Play,
  RotateCcw,
  Settings,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BaytLibrary } from './components/BaytLibrary';
import { LearningPath } from './components/LearningPath';
import { LessonPlayer } from './components/LessonPlayer';
import {
  CheatSheetContent,
  CheatSheetModal,
  ResetConfirmModal,
  UnitSummaryModal,
  UpcomingPreviewModal,
} from './components/Modals';
import { ProgressSettings } from './components/ProgressSettings';
import { ALL_LESSONS, getQuestionById } from './data/curriculum';
import {
  ActiveTab,
  Lesson,
  LessonQuestion,
  Unit,
  UpcomingUnitPreview,
  UserProgress,
} from './types/alfiyyah';
import {
  applyHeartRegen,
  createDefaultProgress,
  loadProgress,
  MAX_HEARTS,
  saveProgress,
  updateStreakOnCompletion,
} from './utils/storage';
import { initYouTubeReciter, stopAllAudio } from './utils/audio';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<ActiveTab>('learn');

  // Lesson & Modal States
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [summaryModalState, setSummaryModalState] = useState<{
    unit: Unit;
    pendingLesson?: Lesson;
  } | null>(null);
  const [cheatSheetModalOpen, setCheatSheetModalOpen] = useState(false);
  const [upcomingPreview, setUpcomingPreview] = useState<UpcomingUnitPreview | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (progress.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.theme]);

  // Persist to localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Pre-load hidden YouTube IFrame API player so first user tap triggers instant playback
  useEffect(() => {
    initYouTubeReciter();
  }, []);

  // Stop any playing audio when navigating between tabs
  useEffect(() => {
    stopAllAudio();
  }, [activeTab]);

  // Periodic heart regeneration check
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        const updated = applyHeartRegen(prev);
        return updated.hearts !== prev.hearts ? updated : prev;
      });
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  const toggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const toggleUnlockAll = () => {
    setProgress((prev) => ({ ...prev, unlockAllMode: !prev.unlockAllMode }));
  };

  const handleLoseHeart = () => {
    setProgress((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
      lastHeartLossTime: prev.lastHeartLossTime ?? Date.now(),
    }));
  };

  const handleRefillHearts = () => {
    setProgress((prev) => ({
      ...prev,
      hearts: MAX_HEARTS,
      lastHeartLossTime: null,
    }));
  };

  const handleRecordMistake = (questionId: string, promptPreview: string) => {
    if (!activeLesson) return;
    setProgress((prev) => {
      const filtered = prev.mistakes.filter((m) => m.questionId !== questionId);
      return {
        ...prev,
        mistakes: [
          {
            questionId,
            lessonId: activeLesson.id,
            unitId: activeLesson.unitId,
            promptPreview,
            timestamp: Date.now(),
          },
          ...filtered,
        ].slice(0, 40),
      };
    });
  };

  const handleCompleteLesson = ({
    xpEarned,
    accuracy,
    lessonId,
  }: {
    xpEarned: number;
    accuracy: number;
    lessonId: string;
  }) => {
    setProgress((prev) => {
      const { streak, lastActiveDate } = updateStreakOnCompletion(prev);
      const isCustomReview = lessonId === 'custom-mistakes-review';
      const completedLessons = isCustomReview
        ? prev.completedLessons
        : prev.completedLessons.includes(lessonId)
        ? prev.completedLessons
        : [...prev.completedLessons, lessonId];

      const prevBest = prev.lessonBestAccuracy[lessonId] ?? 0;
      const nextBestAccuracy = isCustomReview
        ? prev.lessonBestAccuracy
        : {
            ...prev.lessonBestAccuracy,
            [lessonId]: Math.max(prevBest, accuracy),
          };

      // If this was the mistakes review and user completed it, clear reviewed mistakes
      const remainingMistakes = isCustomReview ? [] : prev.mistakes;

      return {
        ...prev,
        xp: prev.xp + xpEarned,
        streak,
        lastActiveDate,
        completedLessons,
        lessonBestAccuracy: nextBestAccuracy,
        mistakes: remainingMistakes,
      };
    });
    setActiveLesson(null);
  };

  const handleStartMistakesReview = () => {
    const questions: LessonQuestion[] = [];
    for (const m of progress.mistakes) {
      const found = getQuestionById(m.questionId);
      if (found && found.question.type !== 'micro_learn') {
        questions.push(found.question);
      }
      if (questions.length >= 10) break;
    }
    if (questions.length === 0) return;

    const reviewLesson: Lesson = {
      id: 'custom-mistakes-review',
      unitId: 'review',
      order: 0,
      titleAr: 'مُرَاجَعَةُ الْأَخْطَاءِ',
      titleMl: 'തെറ്റുകളുടെ ആവർത്തന പരിശീലനം',
      baytRangeLabel: `${questions.length} ചോദ്യങ്ങൾ`,
      xpReward: 20,
      questions,
    };
    setActiveLesson(reviewLesson);
  };

  const handleResetConfirm = () => {
    const fresh = createDefaultProgress();
    fresh.theme = progress.theme; // Keep current theme preference smoothly
    setProgress(fresh);
    setResetModalOpen(false);
    setActiveTab('learn');
  };

  const nextRecommendedLesson = useMemo(() => {
    for (const l of ALL_LESSONS) {
      if (!progress.completedLessons.includes(l.id)) return l;
    }
    return ALL_LESSONS[0];
  }, [progress.completedLessons]);

  const completionPct = Math.round(
    (progress.completedLessons.length / Math.max(1, ALL_LESSONS.length)) * 100
  );

  // Full-screen Lesson Player when active
  if (activeLesson) {
    return (
      <LessonPlayer
        lesson={activeLesson}
        hearts={progress.hearts}
        soundEnabled={progress.soundEnabled}
        onToggleSound={toggleSound}
        onLoseHeart={handleLoseHeart}
        onRefillHearts={handleRefillHearts}
        onRecordMistake={handleRecordMistake}
        onComplete={handleCompleteLesson}
        onExit={() => setActiveLesson(null)}
      />
    );
  }

  const navItems: { id: ActiveTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'learn', label: 'പഠന പാത', shortLabel: 'പഠനം', icon: Compass },
    { id: 'library', label: 'ബൈത്ത് & ഹിഫ്സ്', shortLabel: 'ഹിഫ്സ്', icon: BookMarked },
    { id: 'cheatsheet', label: 'വ്യാകരണ സഹായി', shortLabel: 'സഹായി', icon: BookOpen },
    { id: 'settings', label: 'പുരോഗതി & ബാക്കപ്പ്', shortLabel: 'പുരോഗതി', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Mobile & Tablet Top App Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('learn')}
          className="flex items-center gap-2 min-w-0 cursor-pointer"
        >
          <span dir="rtl" className="font-arabic text-xl font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            ألفية ابن مالك
          </span>
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400 tabular-nums">
            <Flame className="h-4 w-4 fill-orange-500 text-orange-500" />
            <span>{progress.streak}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>{progress.xp}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span>{progress.hearts}</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="തീം മാറ്റുക"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {progress.theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </header>

      {/* Main Responsive 3-Column Desktop Shell */}
      <div className="max-w-7xl mx-auto flex items-start">
        {/* Left Navigation Sidebar (Desktop >= lg) */}
        <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 sticky top-0 h-screen border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 px-4 py-6">
          <div className="space-y-8">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className="w-full text-left px-3 space-y-0.5 cursor-pointer"
            >
              <div dir="rtl" className="font-arabic text-2xl font-bold text-emerald-700 dark:text-emerald-400 text-left">
                ألفية ابن مالك
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                അൽഫിയ പഠിക്കാം
              </div>
            </button>

            {/* Nav Destinations */}
            <nav className="space-y-1.5" aria-label="പ്രധാന നാവിഗേഷൻ">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Utilities */}
          <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setCheatSheetModalOpen(true)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition-colors flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>ദ്രുത വ്യാകരണ പട്ടിക</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {progress.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{progress.theme === 'dark' ? 'ലൈറ്റ്' : 'ഡാർക്ക്'}</span>
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {progress.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                <span>{progress.soundEnabled ? 'ശബ്ദം' : 'മ്യൂട്ട്'}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Center Primary Content Stage */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12">
          <div className="max-w-2xl mx-auto">
            {activeTab === 'learn' && (
              <LearningPath
                completedLessons={progress.completedLessons}
                lessonBestAccuracy={progress.lessonBestAccuracy}
                unlockAllMode={progress.unlockAllMode}
                onStartLesson={(lesson) => setActiveLesson(lesson)}
                onOpenSummary={(unit, pendingLesson) =>
                  setSummaryModalState({ unit, pendingLesson })
                }
                onOpenUpcomingPreview={(preview) => setUpcomingPreview(preview)}
              />
            )}

            {activeTab === 'library' && <BaytLibrary />}

            {activeTab === 'cheatsheet' && (
              <div className="space-y-6 pb-8">
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    جَدَاوِلُ النَّحْوِ الْمُخْتَصَرَةُ
                  </p>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                    വ്യാകരണ സഹായി (Quick Reference)
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    ഇസ്മ്-ഫിഅ്‌ൽ അടയാളങ്ങൾ, അസ്മാഉസ്സിത്ത, മുസന്ന, ബഹുവചനങ്ങൾ, അഫ്ആലുൽ ഖംസ, നകിറ-മഅ്‌രിഫ & ളമീറുകൾ ഒറ്റ നോട്ടത്തിൽ.
                  </p>
                </div>
                <CheatSheetContent />
              </div>
            )}

            {activeTab === 'settings' && (
              <ProgressSettings
                progress={progress}
                onToggleTheme={toggleTheme}
                onToggleSound={toggleSound}
                onToggleUnlockAll={toggleUnlockAll}
                onRefillHearts={handleRefillHearts}
                onStartMistakesReview={handleStartMistakesReview}
                onImportProgress={(data) => setProgress(data)}
                onRequestReset={() => setResetModalOpen(true)}
              />
            )}
          </div>
        </main>

        {/* Right Companion Rail (Desktop >= xl) */}
        <aside className="hidden xl:flex flex-col gap-5 w-80 shrink-0 sticky top-0 h-screen py-6 pr-6 overflow-y-auto">
          {/* Top Metrics Row */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-800 text-center">
            <div className="px-2">
              <div className="flex items-center justify-center gap-1 text-orange-600 dark:text-orange-400 font-bold text-lg tabular-nums">
                <Flame className="h-4.5 w-4.5 fill-orange-500 text-orange-500" />
                <span>{progress.streak}</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                സ്ട്രീക്ക്
              </div>
            </div>
            <div className="px-2">
              <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-lg tabular-nums">
                <Trophy className="h-4.5 w-4.5 text-amber-500" />
                <span>{progress.xp}</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                XP
              </div>
            </div>
            <div className="px-2">
              <div className="flex items-center justify-center gap-1 text-rose-600 dark:text-rose-400 font-bold text-lg tabular-nums">
                <Heart className="h-4.5 w-4.5 fill-rose-500 text-rose-500" />
                <span>{progress.hearts}</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                ഹൃദയങ്ങൾ
              </div>
            </div>
          </div>

          {/* Current Progress & Next Lesson Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                പഠന പുരോഗതി
              </h2>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {completionPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(4, completionPct)}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed tabular-nums">
              {progress.completedLessons.length} / {ALL_LESSONS.length} പാഠങ്ങൾ പൂർത്തിയാക്കി (ബൈത്ത് 1–75).
            </p>
            {nextRecommendedLesson && (
              <button
                type="button"
                onClick={() => setActiveLesson(nextRecommendedLesson)}
                className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>അടുത്ത പാഠം തുടങ്ങാം</span>
              </button>
            )}
          </div>

          {/* Heart Refill Prompt if < 5 */}
          {progress.hearts < MAX_HEARTS && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 p-4 space-y-2.5">
              <p className="text-xs font-bold text-rose-800 dark:text-rose-300">
                ഹൃദയങ്ങൾ കുറവാണ് ({progress.hearts}/{MAX_HEARTS})
              </p>
              <button
                type="button"
                onClick={handleRefillHearts}
                className="w-full min-h-[40px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                5 ഹൃദയങ്ങൾ നിറയ്ക്കുക
              </button>
            </div>
          )}

          {/* Weak Spots / Mistakes Launcher */}
          {progress.mistakes.length > 0 && (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/30 p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300">
                  തെറ്റുകൾ ആവർത്തിക്കാം
                </h3>
                <p className="text-xs text-amber-800/80 dark:text-amber-400/80 mt-0.5 tabular-nums">
                  {progress.mistakes.length} ചോദ്യങ്ങൾ വീണ്ടും പരിശീലിക്കാൻ തയ്യാറാണ്.
                </p>
              </div>
              <button
                type="button"
                onClick={handleStartMistakesReview}
                className="w-full min-h-[42px] rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ആവർത്തനം തുടങ്ങാം</span>
              </button>
            </div>
          )}

          {/* Quick Cheat Sheet Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              വ്യാകരണ സംഗ്രഹ പട്ടിക
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              علامات الاسم · المثنى والجمع · الأفعال الخمسة · النكرة والمعرفة والضمائر എന്നിവ പെട്ടെന്ന് പരിശോധിക്കാൻ.
            </p>
            <button
              type="button"
              onClick={() => setCheatSheetModalOpen(true)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>പട്ടിക തുറക്കുക</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile & Tablet Fixed Bottom Tab Bar (< lg) */}
      <nav
        aria-label="മൊബൈൽ നാവിഗേഷൻ"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                    : 'text-slate-500 dark:text-slate-400 font-medium'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <UnitSummaryModal
        unit={summaryModalState?.unit ?? null}
        pendingLesson={summaryModalState?.pendingLesson ?? null}
        onClose={() => {
          stopAllAudio();
          setSummaryModalState(null);
        }}
        onStartPendingLesson={(lesson) => {
          stopAllAudio();
          setActiveLesson(lesson);
        }}
      />

      <CheatSheetModal
        open={cheatSheetModalOpen}
        onClose={() => {
          stopAllAudio();
          setCheatSheetModalOpen(false);
        }}
      />

      <UpcomingPreviewModal
        preview={upcomingPreview}
        onClose={() => setUpcomingPreview(null)}
      />

      <ResetConfirmModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleResetConfirm}
      />
    </div>
  );
}
