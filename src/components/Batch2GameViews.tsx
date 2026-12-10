import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Gauge,
  Headphones,
  Loader2,
  RotateCcw,
  Sparkles,
  Timer,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  AudioBaytQuizQuestion,
  BucketSortQuestion,
  EndingBuilderQuestion,
  LightningRoundQuestion,
  WordTapQuestion,
} from '../types/alfiyyah';
import {
  playBaytRecitation,
  playCorrectSound,
  playTapSound,
  playWrongSound,
  speakArabicExample,
  stopAllAudio,
  updateActiveBaytSlow,
} from '../utils/audio';
import { SoundWaveBars, SpeakButton, useAudioPlaybackState } from './SpeakButton';

// =================== 7. GRAMMAR BUCKET SORT ===================

interface BucketSortViewProps {
  question: BucketSortQuestion;
  assignments: Record<string, string>; // itemId -> bucketId
  activeItemId: string | null;
  status: 'idle' | 'correct' | 'wrong';
  soundEnabled: boolean;
  onSelectActiveItem: (itemId: string) => void;
  onAssignToBucket: (bucketId: string) => void;
  onRemoveFromBucket: (itemId: string) => void;
  onResetAll: () => void;
}

export const BucketSortView: React.FC<BucketSortViewProps> = ({
  question,
  assignments,
  activeItemId,
  status,
  soundEnabled,
  onSelectActiveItem,
  onAssignToBucket,
  onRemoveFromBucket,
  onResetAll,
}) => {
  const unplacedItems = question.items.filter((item) => !assignments[item.id]);
  const effectiveActiveId =
    activeItemId && !assignments[activeItemId]
      ? activeItemId
      : unplacedItems[0]?.id ?? null;

  const bucketGridCols =
    question.buckets.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {question.promptMl}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            അറബി പദം തിരഞ്ഞെടുത്ത് ശരിയായ വിഭാഗത്തിൽ തൊടുക (തൊടുമ്പോൾ ഉച്ചാരണം കേൾക്കാം).
          </p>
        </div>

        {status === 'idle' && Object.keys(assignments).length > 0 && (
          <button
            type="button"
            onClick={() => {
              playTapSound(soundEnabled);
              onResetAll();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>വീണ്ടും തുടങ്ങുക</span>
          </button>
        )}
      </div>

      {/* Unplaced Word Tray */}
      <div className="rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
          <span>തരംതിരിക്കാനുള്ള പദങ്ങൾ</span>
          <span className="tabular-nums">
            {Object.keys(assignments).length} / {question.items.length} ചേർത്തു
          </span>
        </div>

        {unplacedItems.length === 0 ? (
          <div className="py-3 text-center text-sm font-medium text-emerald-700 dark:text-emerald-400">
            എല്ലാ പദങ്ങളും വിഭാഗങ്ങളിൽ ചേർത്തു! താഴെ "ഉത്തരം പരിശോധിക്കുക" അമർത്തുക.
          </div>
        ) : (
          <div dir="rtl" className="flex flex-wrap items-center justify-center gap-2.5">
            {unplacedItems.map((item) => {
              const isSelected = effectiveActiveId === item.id && status === 'idle';
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={status !== 'idle'}
                  onClick={() => {
                    void speakArabicExample(item.arabic, {
                      id: `bs-${question.id}-${item.id}`,
                      forceReplay: true,
                    });
                    playTapSound(soundEnabled);
                    onSelectActiveItem(item.id);
                  }}
                  className={`rounded-2xl border-2 border-b-4 px-4 py-2.5 min-h-[52px] transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:cursor-default ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-100 ring-2 ring-emerald-500/25 -translate-y-0.5'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 hover:border-emerald-400'
                  }`}
                >
                  <span className="font-arabic-ui text-xl sm:text-2xl font-bold leading-snug">
                    {item.arabic}
                  </span>
                  <span dir="ltr" className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {item.meaningMl}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Buckets */}
      <div className={`grid ${bucketGridCols} gap-3`}>
        {question.buckets.map((bucket) => {
          const placedInBucket = question.items.filter((i) => assignments[i.id] === bucket.id);
          const canDrop = status === 'idle' && effectiveActiveId !== null;

          return (
            <div
              key={bucket.id}
              role="button"
              tabIndex={canDrop ? 0 : -1}
              onClick={() => {
                if (!canDrop) return;
                playTapSound(soundEnabled);
                onAssignToBucket(bucket.id);
              }}
              onKeyDown={(e) => {
                if (!canDrop) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playTapSound(soundEnabled);
                  onAssignToBucket(bucket.id);
                }
              }}
              className={`rounded-3xl border-2 p-4 min-h-[156px] flex flex-col transition-all text-left ${
                canDrop
                  ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 hover:bg-emerald-50/30 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20 cursor-pointer'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              {/* Bucket Header */}
              <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <p
                    dir="rtl"
                    className="font-arabic-ui text-lg font-bold text-emerald-700 dark:text-emerald-400 text-right sm:text-left"
                  >
                    {bucket.labelAr}
                  </p>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                    {bucket.labelMl}
                  </p>
                </div>
                <span className="text-xs font-bold tabular-nums px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                  {placedInBucket.length}
                </span>
              </div>

              {/* Placed Items inside this Bucket */}
              <div dir="rtl" className="flex flex-wrap gap-2 flex-1 content-start">
                {placedInBucket.length === 0 ? (
                  <p
                    dir="ltr"
                    className="w-full text-center text-xs text-slate-400 dark:text-slate-500 py-4"
                  >
                    {canDrop ? 'ഇവിടെ തൊട്ട് ചേർക്കുക' : 'പദങ്ങളൊന്നുമില്ല'}
                  </p>
                ) : (
                  placedInBucket.map((item) => {
                    const isItemCorrect = item.bucketId === bucket.id;
                    const correctBucket = question.buckets.find((b) => b.id === item.bucketId);

                    let chipStyle =
                      'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-900/60';
                    if (status !== 'idle') {
                      chipStyle = isItemCorrect
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/70 dark:text-emerald-200'
                        : 'border-rose-500 bg-rose-100 text-rose-900 dark:border-rose-500 dark:bg-rose-950/70 dark:text-rose-200';
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void speakArabicExample(item.arabic, {
                            id: `bs-placed-${question.id}-${item.id}`,
                            forceReplay: true,
                          });
                          if (status === 'idle') {
                            playTapSound(soundEnabled);
                            onRemoveFromBucket(item.id);
                          }
                        }}
                        className={`rounded-xl border px-3 py-1.5 min-h-[40px] transition-all flex items-center gap-1.5 cursor-pointer ${chipStyle}`}
                      >
                        <span className="font-arabic-ui text-lg font-bold">{item.arabic}</span>
                        {status !== 'idle' &&
                          (isItemCorrect ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <span
                              dir="ltr"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-300"
                            >
                              <XCircle className="h-3.5 w-3.5 shrink-0" />
                              {correctBucket ? `→ ${correctBucket.labelAr}` : ''}
                            </span>
                          ))}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// =================== 8. ENDING SELECTOR / HARAKAH BUILDER ===================

interface EndingBuilderViewProps {
  question: EndingBuilderQuestion;
  selectedId: string | null;
  status: 'idle' | 'correct' | 'wrong';
  onSelect: (id: string) => void;
}

export const EndingBuilderView: React.FC<EndingBuilderViewProps> = ({
  question,
  selectedId,
  status,
  onSelect,
}) => {
  const chosenOption = question.options.find((o) => o.id === selectedId);
  const correctOption = question.options.find((o) => o.isCorrect);

  const displayedWord =
    status !== 'idle' && status === 'wrong' && correctOption
      ? correctOption.completedWordAr
      : chosenOption
      ? chosenOption.completedWordAr
      : `${question.wordStemAr}___`;

  const gridCols =
    question.options.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
          {question.promptMl}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          സൂചന: {question.hintMl}
        </p>
      </div>

      {/* Live Sentence Stage */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-4">
        <p
          dir="rtl"
          className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-[2.2]"
        >
          {question.sentenceBefore}{' '}
          <span
            className={`inline-block rounded-2xl border-2 px-3.5 py-0.5 mx-1 transition-all ${
              status === 'correct'
                ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200'
                : status === 'wrong'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                : chosenOption
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-dashed border-amber-400 bg-amber-50/70 text-amber-800 dark:border-amber-500/70 dark:bg-amber-950/30 dark:text-amber-300'
            }`}
          >
            {displayedWord}
          </span>
          {question.sentenceAfter ? ` ${question.sentenceAfter}` : ''}
        </p>

        {status !== 'idle' && (
          <div className="flex items-center justify-center pt-1">
            <SpeakButton
              text={question.fullCorrectSentenceAr}
              label="പൂർണ്ണ വാക്യം കേൾക്കുക"
              size="sm"
              playbackId={`ending-full-${question.id}`}
              forceReplay
            />
          </div>
        )}
      </div>

      {/* Ending Option Cards */}
      <div className={`grid ${gridCols} gap-3`}>
        {question.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          const optPlaybackId = `ending-${question.id}-${opt.id}`;

          let cardStyle =
            'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-600';
          if (status === 'idle' && isSelected) {
            cardStyle =
              'border-emerald-500 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20';
          } else if (status !== 'idle') {
            if (opt.isCorrect) {
              cardStyle =
                'border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/60';
            } else if (isSelected && !opt.isCorrect) {
              cardStyle = 'border-rose-500 bg-rose-50 dark:border-rose-500 dark:bg-rose-950/60';
            } else {
              cardStyle =
                'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 opacity-65';
            }
          }

          const handleTap = () => {
            void speakArabicExample(opt.completedWordAr, {
              id: optPlaybackId,
              forceReplay: true,
            });
            if (status === 'idle') {
              onSelect(opt.id);
            }
          };

          return (
            <div
              key={opt.id}
              role="button"
              tabIndex={0}
              onClick={handleTap}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTap();
                }
              }}
              className={`rounded-2xl border-2 border-b-4 p-4 transition-all flex flex-col items-center justify-between gap-2 text-center cursor-pointer active:translate-y-0.5 ${cardStyle}`}
            >
              <div className="w-full flex items-center justify-between">
                <SpeakButton
                  text={opt.completedWordAr}
                  size="sm"
                  playbackId={optPlaybackId}
                  forceReplay
                />
                <span
                  dir="rtl"
                  className="font-arabic-ui text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  {opt.completedWordAr}
                </span>
              </div>
              <div
                dir="rtl"
                className="font-arabic text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white py-1"
              >
                {opt.endingAr}
              </div>
              {status !== 'idle' && (
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                  {opt.reasonMl}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// =================== 9. WORD TAPPER / I'RAB DETECTIVE ===================

interface WordTapViewProps {
  question: WordTapQuestion;
  tappedIdx: number | null;
  status: 'idle' | 'correct' | 'wrong';
  onTapToken: (idx: number) => void;
}

export const WordTapView: React.FC<WordTapViewProps> = ({
  question,
  tappedIdx,
  status,
  onTapToken,
}) => {
  const targetTokens = question.tokens.filter((t) => t.isTarget);
  const wronglyTappedToken =
    status === 'wrong' && tappedIdx !== null ? question.tokens[tappedIdx] : null;

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <p
          dir="rtl"
          className="font-arabic-ui text-lg font-bold text-emerald-700 dark:text-emerald-400 text-right sm:text-left"
        >
          {question.ruleLabelAr}
        </p>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
          {question.promptMl}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          സൂചന: {question.hintMl}
        </p>
      </div>

      {/* Interactive Arabic Sentence Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-5">
        <div dir="rtl" className="flex flex-wrap items-center justify-center gap-3">
          {question.tokens.map((token, idx) => {
            const isTargetRevealed = status !== 'idle' && token.isTarget;
            const isWronglyTapped = status === 'wrong' && tappedIdx === idx && !token.isTarget;

            let tokenClasses =
              'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:border-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40';
            if (isTargetRevealed) {
              tokenClasses =
                'border-emerald-500 bg-emerald-100 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/70 dark:text-emerald-200 ring-2 ring-emerald-500/30';
            } else if (isWronglyTapped) {
              tokenClasses =
                'border-rose-500 bg-rose-100 text-rose-900 dark:border-rose-500 dark:bg-rose-950/70 dark:text-rose-200';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  void speakArabicExample(token.text, {
                    id: `wtap-${question.id}-${idx}`,
                    forceReplay: true,
                  });
                  if (status === 'idle') {
                    onTapToken(idx);
                  }
                }}
                className={`font-arabic text-2xl sm:text-3xl font-bold px-4 py-3 min-h-[58px] rounded-2xl border-2 border-b-4 transition-all cursor-pointer active:translate-y-0.5 ${tokenClasses}`}
              >
                {token.text}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-center">
          <SpeakButton
            text={question.fullSentenceAr}
            label="വാക്യം കേൾക്കുക"
            size="sm"
            playbackId={`wtap-full-${question.id}`}
            forceReplay
          />
        </div>

        {status !== 'idle' && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-left">
            {targetTokens.map((t, i) =>
              t.irabMl ? (
                <div
                  key={i}
                  className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <span className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                    {t.irabMl}
                  </span>
                  <span
                    dir="rtl"
                    className="font-arabic-ui text-lg font-bold text-emerald-700 dark:text-emerald-300 shrink-0"
                  >
                    {t.text}
                  </span>
                </div>
              ) : null
            )}
            {wronglyTappedToken?.irabMl && (
              <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 px-3.5 py-2.5 flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm text-rose-900 dark:text-rose-200">
                  നിങ്ങൾ തൊട്ട പദം: {wronglyTappedToken.irabMl}
                </span>
                <span
                  dir="rtl"
                  className="font-arabic-ui text-lg font-bold text-rose-700 dark:text-rose-300 shrink-0"
                >
                  {wronglyTappedToken.text}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// =================== 10. LISTEN & IDENTIFY THE BAYT (YOUTUBE RECITATION) ===================

interface AudioBaytQuizViewProps {
  question: AudioBaytQuizQuestion;
  selectedId: string | null;
  status: 'idle' | 'correct' | 'wrong';
  onSelect: (id: string) => void;
}

export const AudioBaytQuizView: React.FC<AudioBaytQuizViewProps> = ({
  question,
  selectedId,
  status,
  onSelect,
}) => {
  const [slow, setSlow] = useState(false);
  const audioState = useAudioPlaybackState();
  const playbackId = `audio-bayt-quiz-${question.id}`;

  const isThisActive = audioState.activeId === playbackId && audioState.status !== 'idle';
  const isLoading = audioState.activeId === playbackId && audioState.status === 'loading';
  const isPlaying = audioState.activeId === playbackId && audioState.status === 'playing';

  const handleToggleRecitation = () => {
    if (isThisActive) {
      stopAllAudio();
    } else {
      playBaytRecitation({
        id: playbackId,
        baytNumber: question.baytNumber,
        audioStart: question.audioStart,
        audioEnd: question.audioEnd,
        slow,
        repeat: false,
      });
    }
  };

  const handleToggleSlow = () => {
    const nextSlow = !slow;
    setSlow(nextSlow);
    if (isThisActive) {
      updateActiveBaytSlow(playbackId, nextSlow);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
          {question.promptMl}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          യഥാർത്ഥ പാരായണം കേട്ട് അതിനോട് യോജിക്കുന്ന അൽഫിയ ബൈത്ത് തിരഞ്ഞെടുക്കുക.
        </p>
      </div>

      {/* Prominent Human Recitation Player Card */}
      <div className="rounded-3xl border border-emerald-200 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900 p-6 flex flex-col items-center text-center gap-4">
        <div
          className={`h-16 w-16 rounded-2xl flex items-center justify-center transition-all ${
            isPlaying
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 scale-105'
              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
          }`}
        >
          {isLoading ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : isPlaying ? (
            <SoundWaveBars className="h-6 w-7 text-white" />
          ) : (
            <Headphones className="h-8 w-8" />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleRecitation}
            className={`min-h-[48px] px-6 py-2.5 rounded-2xl font-bold text-sm border-b-4 active:border-b-0 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isPlaying
                ? 'bg-emerald-700 hover:bg-emerald-800 border-emerald-900 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 border-emerald-800 text-white'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>ലോഡ് ചെയ്യുന്നു...</span>
              </>
            ) : isPlaying ? (
              <>
                <SoundWaveBars className="text-white" />
                <span dir="rtl" className="font-arabic-ui text-sm">
                  يُتْلَى الآن
                </span>
                <span>(നിർത്തുക)</span>
              </>
            ) : (
              <>
                <Volume2 className="h-5 w-5" />
                <span>പാരായണം കേൾക്കുക</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleSlow}
            aria-pressed={slow}
            className={`min-h-[48px] px-4 py-2.5 rounded-2xl border-2 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              slow
                ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
            }`}
          >
            <Gauge className="h-4 w-4" />
            <span>സാവധാനം (0.75x)</span>
          </button>
        </div>
      </div>

      {/* 3 Written Bayt Options */}
      <div className="space-y-3">
        {question.options.map((opt, idx) => {
          const isSelected = selectedId === opt.id;
          let cardStyle =
            'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-600';
          if (status === 'idle' && isSelected) {
            cardStyle =
              'border-emerald-500 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20';
          } else if (status !== 'idle') {
            if (opt.isCorrect) {
              cardStyle =
                'border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/50';
            } else if (isSelected && !opt.isCorrect) {
              cardStyle = 'border-rose-500 bg-rose-50 dark:border-rose-500 dark:bg-rose-950/50';
            } else {
              cardStyle =
                'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 opacity-65';
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={status !== 'idle'}
              onClick={() => onSelect(opt.id)}
              className={`w-full rounded-2xl border-2 border-b-4 p-4 sm:p-5 transition-all text-left cursor-pointer disabled:cursor-default ${cardStyle}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                  ഓപ്ഷൻ {idx + 1}
                </span>
                {status !== 'idle' && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ബൈത്ത് {opt.baytNumber}
                  </span>
                )}
              </div>
              <div
                dir="rtl"
                className="font-arabic text-xl sm:text-2xl font-bold text-slate-900 dark:text-white grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-5 text-center"
              >
                <p>{opt.hemistich1}</p>
                <p>{opt.hemistich2}</p>
              </div>
              {status !== 'idle' && (
                <p className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {opt.meaningMl}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// =================== 11. 15-SECOND LIGHTNING COMBO ===================

export interface LightningRoundResult {
  correctCount: number;
  totalCount: number;
  maxStreak: number;
  bonusXp: number;
  timedOut: boolean;
}

interface LightningRoundViewProps {
  question: LightningRoundQuestion;
  soundEnabled: boolean;
  onCompleteRound: (result: LightningRoundResult) => void;
}

export const LightningRoundView: React.FC<LightningRoundViewProps> = ({
  question,
  soundEnabled,
  onCompleteRound,
}) => {
  const totalMs = Math.max(5, question.durationSeconds) * 1000;
  const [phase, setPhase] = useState<'ready' | 'active' | 'finished'>('ready');
  const [msLeft, setMsLeft] = useState(totalMs);
  const [subIdx, setSubIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [bonusXp, setBonusXp] = useState(0);
  const [flashState, setFlashState] = useState<{ optId: string; isCorrect: boolean } | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const deadlineRef = useRef<number>(0);
  const finishedRef = useRef(false);
  const statsRef = useRef({ correctCount: 0, maxStreak: 0, bonusXp: 0 });
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    statsRef.current = { correctCount, maxStreak, bonusXp };
  }, [correctCount, maxStreak, bonusXp]);

  const finishNow = (
    didTimeout: boolean,
    overrideStats?: { correctCount: number; maxStreak: number; bonusXp: number }
  ) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    const finalStats = overrideStats ?? statsRef.current;
    setTimedOut(didTimeout);
    setPhase('finished');
    onCompleteRound({
      correctCount: finalStats.correctCount,
      totalCount: question.subQuestions.length,
      maxStreak: finalStats.maxStreak,
      bonusXp: finalStats.bonusXp,
      timedOut: didTimeout,
    });
  };

  useEffect(() => {
    if (phase !== 'active') return;
    deadlineRef.current = performance.now() + totalMs;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, deadlineRef.current - performance.now());
      setMsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        finishNow(true);
      }
    }, 80);

    return () => {
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const handleStart = () => {
    playTapSound(soundEnabled);
    finishedRef.current = false;
    setMsLeft(totalMs);
    setSubIdx(0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setBonusXp(0);
    setFlashState(null);
    setTimedOut(false);
    statsRef.current = { correctCount: 0, maxStreak: 0, bonusXp: 0 };
    setPhase('active');
  };

  const currentSub = question.subQuestions[subIdx];

  const handlePickOption = (opt: LightningRoundQuestion['subQuestions'][number]['options'][number]) => {
    if (phase !== 'active' || flashState !== null || finishedRef.current) return;

    void speakArabicExample(opt.labelAr, {
      id: `lightning-${question.id}-${currentSub.id}-${opt.id}`,
      forceReplay: true,
    });

    let nextCorrect = correctCount;
    let nextStreak = 0;
    let nextMaxStreak = maxStreak;
    let nextBonusXp = bonusXp;

    if (opt.isCorrect) {
      playCorrectSound(soundEnabled);
      nextCorrect += 1;
      nextStreak = streak + 1;
      nextMaxStreak = Math.max(maxStreak, nextStreak);
      // 2x XP streak multiplier once user hits 2+ consecutive correct answers
      const gained = nextStreak >= 2 ? 8 : 4;
      nextBonusXp += gained;
    } else {
      playWrongSound(soundEnabled);
      nextStreak = 0;
    }

    setCorrectCount(nextCorrect);
    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);
    setBonusXp(nextBonusXp);
    statsRef.current = {
      correctCount: nextCorrect,
      maxStreak: nextMaxStreak,
      bonusXp: nextBonusXp,
    };
    setFlashState({ optId: opt.id, isCorrect: opt.isCorrect });

    advanceTimerRef.current = window.setTimeout(() => {
      setFlashState(null);
      if (subIdx + 1 >= question.subQuestions.length) {
        finishNow(false, {
          correctCount: nextCorrect,
          maxStreak: nextMaxStreak,
          bonusXp: nextBonusXp,
        });
      } else {
        setSubIdx((i) => i + 1);
      }
    }, 220);
  };

  if (phase === 'ready') {
    return (
      <div className="rounded-3xl border-2 border-amber-300 dark:border-amber-800/70 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900 p-6 sm:p-8 text-center space-y-6">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/25">
          <Zap className="h-9 w-9 fill-current" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {question.titleMl}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
            {question.subtitleMl}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-white/90 dark:bg-slate-900/80 p-3.5">
            <div className="flex items-center justify-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold text-lg tabular-nums">
              <Timer className="h-4.5 w-4.5" />
              <span>{question.durationSeconds}s</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {question.subQuestions.length} ദ്രുത ചോദ്യങ്ങൾ
            </div>
          </div>

          <div className="rounded-2xl border border-orange-200 dark:border-orange-900/60 bg-white/90 dark:bg-slate-900/80 p-3.5">
            <div className="flex items-center justify-center gap-1.5 text-orange-600 dark:text-orange-400 font-bold text-lg">
              <Flame className="h-4.5 w-4.5 fill-current" />
              <span>2x XP</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              തുടർച്ചയായ ശരിക്ക് ബോണസ്
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="w-full max-w-sm mx-auto min-h-[54px] rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-base border-b-4 border-amber-700 active:border-b-0 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Zap className="h-5 w-5 fill-current" />
          <span>ആരംഭിക്കാം ({question.durationSeconds}s)</span>
        </button>
      </div>
    );
  }

  if (phase === 'finished') {
    return (
      <div className="rounded-3xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-5 animate-pop">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <Sparkles className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {timedOut ? 'സമയം അവസാനിച്ചു!' : 'ലൈറ്റ്നിംഗ് റൗണ്ട് പൂർത്തിയായി!'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {question.summaryMl}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3">
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">ശരിയുത്തരം</div>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
              {correctCount}/{question.subQuestions.length}
            </div>
          </div>
          <div className="rounded-2xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/70 dark:bg-orange-950/30 p-3">
            <div className="text-xs font-medium text-orange-700 dark:text-orange-400">മികച്ച സ്ട്രീക്ക്</div>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-300 tabular-nums mt-0.5">
              {maxStreak}x
            </div>
          </div>
          <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-3">
            <div className="text-xs font-medium text-amber-700 dark:text-amber-400">ബോണസ് XP</div>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-300 tabular-nums mt-0.5">
              +{bonusXp}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Countdown & Rapid-Fire Question Stage
  const pct = Math.max(0, Math.min(100, (msLeft / totalMs) * 100));
  const secondsDisplay = (msLeft / 1000).toFixed(1);
  const timerBarColor =
    msLeft <= 4000 ? 'bg-rose-500' : msLeft <= 8000 ? 'bg-amber-500' : 'bg-emerald-500';
  const timerTextColor =
    msLeft <= 4000
      ? 'text-rose-600 dark:text-rose-400'
      : msLeft <= 8000
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-emerald-700 dark:text-emerald-400';

  return (
    <div className="space-y-4">
      {/* Live Timer & Streak HUD */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-sm font-bold">
          <div className={`flex items-center gap-1.5 tabular-nums ${timerTextColor}`}>
            <Timer className="h-4.5 w-4.5" />
            <span>{secondsDisplay}s</span>
          </div>

          <div className="flex items-center gap-2">
            {streak >= 2 ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 text-xs font-extrabold animate-pop">
                <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                <span>{streak} സ്ട്രീക്ക് · 2x XP!</span>
              </span>
            ) : (
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                +{bonusXp} XP
              </span>
            )}
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
              {subIdx + 1} / {question.subQuestions.length}
            </span>
          </div>
        </div>

        <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-[width] duration-75 ${timerBarColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Current Rapid-Fire Sub-Question */}
      {currentSub && (
        <div
          key={currentSub.id}
          className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 animate-pop"
        >
          <div className="text-center space-y-2.5">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {currentSub.promptMl}
            </h3>

            {currentSub.arabicSnippet && (
              <button
                type="button"
                onClick={() => {
                  void speakArabicExample(currentSub.arabicSnippet!, {
                    id: `lightning-snip-${currentSub.id}`,
                    forceReplay: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 transition-colors cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span
                  dir="rtl"
                  className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
                >
                  {currentSub.arabicSnippet}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {currentSub.options.map((opt) => {
              const isFlashed = flashState?.optId === opt.id;
              let btnStyle =
                'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:border-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 text-slate-900 dark:text-white';
              if (isFlashed) {
                btnStyle = flashState.isCorrect
                  ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-100'
                  : 'border-rose-500 bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-100';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={flashState !== null}
                  onClick={() => handlePickOption(opt)}
                  className={`min-h-[68px] rounded-2xl border-2 border-b-4 px-4 py-3 transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer active:translate-y-0.5 ${btnStyle}`}
                >
                  <span dir="rtl" className="font-arabic-ui text-xl sm:text-2xl font-bold">
                    {opt.labelAr}
                  </span>
                  {opt.labelMl && (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {opt.labelMl}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
