import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  Heart,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  AudioBaytQuizQuestion,
  BucketSortQuestion,
  EndingBuilderQuestion,
  ExampleDetectiveQuestion,
  FillBlankQuestion,
  Lesson,
  LessonQuestion,
  LightningRoundQuestion,
  MicroLearnQuestion,
  PairMatchQuestion,
  SpotFixQuestion,
  WordBankQuestion,
  WordTapQuestion,
} from '../types/alfiyyah';
import {
  playCorrectSound,
  playFanfareSound,
  playMatchSound,
  playTapSound,
  playWrongSound,
  prefetchArabicExamples,
  speakArabicExample,
  stopAllAudio,
} from '../utils/audio';
import { BaytAudioControls, SpeakButton, useAudioPlaybackState } from './SpeakButton';
import {
  AudioBaytQuizView,
  BucketSortView,
  EndingBuilderView,
  LightningRoundResult,
  LightningRoundView,
  WordTapView,
} from './Batch2GameViews';

interface QueueItem {
  question: LessonQuestion;
  instanceKey: string;
  isRetry: boolean;
}

interface LessonPlayerProps {
  lesson: Lesson;
  hearts: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onLoseHeart: () => void;
  onRefillHearts: () => void;
  onRecordMistake: (questionId: string, promptPreview: string) => void;
  onComplete: (result: { xpEarned: number; accuracy: number; lessonId: string }) => void;
  onExit: () => void;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const GAME_TYPE_LABEL: Record<LessonQuestion['type'], string> = {
  micro_learn: 'പാഠം പഠിക്കാം',
  word_bank: 'ബൈത്ത് ക്രമീകരിക്കുക',
  example_detective: 'ഉദാഹരണം കണ്ടെത്തുക',
  spot_fix: 'തെറ്റ് തിരുത്തുക',
  pair_match: 'ജോഡി ചേർക്കുക',
  fill_blank: 'വിട്ടുപോയത് പൂരിപ്പിക്കുക',
  bucket_sort: 'വിഭാഗം തിരിക്കുക',
  ending_builder: 'അവസാനം പൂരിപ്പിക്കുക',
  word_tap: 'പദം തൊട്ട് കണ്ടെത്തുക',
  audio_bayt_quiz: 'കേട്ട് ബൈത്ത് കണ്ടെത്തുക',
  lightning_round: '15-സെക്കൻഡ് ലൈറ്റ്നിംഗ്',
};

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  hearts,
  soundEnabled,
  onToggleSound,
  onLoseHeart,
  onRefillHearts,
  onRecordMistake,
  onComplete,
  onExit,
}) => {
  const [queue, setQueue] = useState<QueueItem[]>(() =>
    lesson.questions.map((q, idx) => ({
      question: q,
      instanceKey: `${q.id}-init-${idx}`,
      isRetry: false,
    }))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctFirstTryCount, setCorrectFirstTryCount] = useState(0);
  const [totalGradedAttempts, setTotalGradedAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Per-question shared feedback state
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackBody, setFeedbackBody] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(false);

  // Word bank state
  const [selectedBankIndices, setSelectedBankIndices] = useState<number[]>([]);

  // Example detective & Fill blank state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showDetectiveMeanings, setShowDetectiveMeanings] = useState(false);

  // Spot & Fix state
  const [tappedTokenIdx, setTappedTokenIdx] = useState<number | null>(null);

  // Pair Match state
  const [selectedArabicId, setSelectedArabicId] = useState<string | null>(null);
  const [selectedMlId, setSelectedMlId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [pairWrongFlash, setPairWrongFlash] = useState<{ ar: string; ml: string } | null>(null);
  const [pairHadMistake, setPairHadMistake] = useState(false);

  // Batch 2 state: Bucket Sort & Lightning Bonus XP
  const [bucketAssignments, setBucketAssignments] = useState<Record<string, string>>({});
  const [activeBucketItemId, setActiveBucketItemId] = useState<string | null>(null);
  const [lightningBonusXp, setLightningBonusXp] = useState(0);

  const currentItem = queue[currentIndex];
  const currentQuestion = currentItem?.question;

  // Reset per-question interactive state and stop active audio when moving to next question
  useEffect(() => {
    stopAllAudio();
    setStatus('idle');
    setFeedbackTitle('');
    setFeedbackBody('');
    setShakeTrigger(false);
    setSelectedBankIndices([]);
    setSelectedOptionId(null);
    setShowDetectiveMeanings(false);
    setTappedTokenIdx(null);
    setSelectedArabicId(null);
    setSelectedMlId(null);
    setMatchedIds([]);
    setPairWrongFlash(null);
    setPairHadMistake(false);
    setBucketAssignments({});
    setActiveBucketItemId(null);
  }, [currentIndex, currentItem?.instanceKey]);

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  // Prewarm Hamdan neural audio blobs for visible interactive Arabic cards/chips/tiles
  useEffect(() => {
    if (!currentQuestion) return;
    if (currentQuestion.type === 'example_detective') {
      prefetchArabicExamples(currentQuestion.options.map((o) => o.arabic));
    } else if (currentQuestion.type === 'fill_blank') {
      prefetchArabicExamples(currentQuestion.options.map((o) => o.arabic));
    } else if (currentQuestion.type === 'word_bank') {
      prefetchArabicExamples([
        ...currentQuestion.correctWords,
        ...(currentQuestion.distractors || []),
      ]);
    } else if (currentQuestion.type === 'pair_match') {
      prefetchArabicExamples(currentQuestion.pairs.map((p) => p.arabic));
    } else if (currentQuestion.type === 'micro_learn') {
      prefetchArabicExamples(currentQuestion.examples.map((ex) => ex.arabic));
    } else if (currentQuestion.type === 'bucket_sort') {
      prefetchArabicExamples(currentQuestion.items.map((item) => item.arabic));
    } else if (currentQuestion.type === 'ending_builder') {
      prefetchArabicExamples([
        ...currentQuestion.options.map((o) => o.completedWordAr),
        currentQuestion.fullCorrectSentenceAr,
      ]);
    } else if (currentQuestion.type === 'word_tap') {
      prefetchArabicExamples([
        ...currentQuestion.tokens.map((t) => t.text),
        currentQuestion.fullSentenceAr,
      ]);
    } else if (currentQuestion.type === 'lightning_round') {
      const texts: string[] = [];
      for (const sq of currentQuestion.subQuestions) {
        if (sq.arabicSnippet) texts.push(sq.arabicSnippet);
        for (const opt of sq.options) texts.push(opt.labelAr);
      }
      prefetchArabicExamples(texts);
    }
  }, [currentQuestion]);

  const wordBankPool = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'word_bank') return [];
    const allTokens = [
      ...currentQuestion.correctWords,
      ...(currentQuestion.distractors || []),
    ];
    return deterministicShuffle(allTokens, currentItem.instanceKey);
  }, [currentQuestion, currentItem?.instanceKey]);

  const shuffledPairColumns = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'pair_match') {
      return { arabic: [], ml: [] };
    }
    return {
      arabic: deterministicShuffle(currentQuestion.pairs, `${currentItem.instanceKey}-ar`),
      ml: deterministicShuffle(currentQuestion.pairs, `${currentItem.instanceKey}-ml`),
    };
  }, [currentQuestion, currentItem?.instanceKey]);

  const triggerShake = () => {
    setShakeTrigger(true);
    setTimeout(() => setShakeTrigger(false), 380);
  };

  const pushToReviewQueue = (q: LessonQuestion, promptPreview: string) => {
    onRecordMistake(q.id, promptPreview);
    setQueue((prev) => [
      ...prev,
      {
        question: q,
        instanceKey: `${q.id}-retry-${prev.length}`,
        isRetry: true,
      },
    ]);
  };

  const handleCorrectOutcome = (title: string, body: string, isGraded = true) => {
    playCorrectSound(soundEnabled);
    setStatus('correct');
    setFeedbackTitle(title);
    setFeedbackBody(body);
    if (isGraded) {
      setTotalGradedAttempts((c) => c + 1);
      if (!currentItem.isRetry) {
        setCorrectFirstTryCount((c) => c + 1);
      }
    }
  };

  const handleWrongOutcome = (title: string, body: string, promptPreview: string) => {
    playWrongSound(soundEnabled);
    triggerShake();
    setStatus('wrong');
    setFeedbackTitle(title);
    setFeedbackBody(body);
    setTotalGradedAttempts((c) => c + 1);
    onLoseHeart();
    pushToReviewQueue(currentQuestion, promptPreview);
  };

  // --- Handlers per Game Type ---
  const handleCheckWordBank = (q: WordBankQuestion) => {
    const builtWords = selectedBankIndices.map((idx) => wordBankPool[idx]);
    const isExact =
      builtWords.length === q.correctWords.length &&
      builtWords.every((w, idx) => w === q.correctWords[idx]);

    if (isExact) {
      handleCorrectOutcome('അഭിനന്ദനങ്ങൾ! കൃത്യമായ ക്രമം.', q.explanationMl);
    } else {
      handleWrongOutcome(
        `ശരിയായ ക്രമം: ${q.fullBaytArabic}`,
        q.explanationMl,
        q.promptMl
      );
    }
  };

  const handleCheckDetective = (q: ExampleDetectiveQuestion) => {
    const chosen = q.options.find((o) => o.id === selectedOptionId);
    if (!chosen) return;
    if (chosen.isCorrect) {
      handleCorrectOutcome('ശരിയുത്തരം!', chosen.reasonMl);
    } else {
      const correctOpt = q.options.find((o) => o.isCorrect);
      handleWrongOutcome(
        `തെറ്റാണ് — ശരിയായ ഉദാഹരണം: ${correctOpt?.arabic || ''}`,
        chosen.reasonMl,
        q.promptMl
      );
    }
  };

  const handleCheckFillBlank = (q: FillBlankQuestion) => {
    const chosen = q.options.find((o) => o.id === selectedOptionId);
    if (!chosen) return;
    if (chosen.isCorrect) {
      handleCorrectOutcome('കൃത്യമായ ഉത്തരം!', q.explanationMl);
    } else {
      const correctOpt = q.options.find((o) => o.isCorrect);
      handleWrongOutcome(
        `ശരിയായ ഉത്തരം: ${correctOpt?.arabic || ''}`,
        q.explanationMl,
        q.promptMl
      );
    }
  };

  const handleTapSpotFixToken = (q: SpotFixQuestion, idx: number) => {
    if (status !== 'idle') return;
    setTappedTokenIdx(idx);
    const token = q.tokens[idx];
    if (token.isWrong) {
      handleCorrectOutcome(
        `തെറ്റ് കണ്ടെത്തി തിരുത്തി: ${token.text} → ${token.correctedText}`,
        q.irabExplanationMl
      );
      if (soundEnabled) {
        setTimeout(() => {
          void speakArabicExample(q.correctedFullSentence, {
            id: `spotfix-${currentItem.instanceKey}`,
            rate: 0.92,
            forceReplay: true,
          });
        }, 350);
      }
    } else {
      const wrongToken = q.tokens.find((t) => t.isWrong);
      handleWrongOutcome(
        `ഈ പദം ശരിയാണ്! തെറ്റുള്ളത്: ${wrongToken?.text || ''} → ${wrongToken?.correctedText || ''}`,
        q.irabExplanationMl,
        q.promptMl
      );
    }
  };

  const tryMatchPair = (q: PairMatchQuestion, arId: string, mlId: string) => {
    if (arId === mlId) {
      playMatchSound(soundEnabled);
      const nextMatched = [...matchedIds, arId];
      setMatchedIds(nextMatched);
      setSelectedArabicId(null);
      setSelectedMlId(null);

      if (nextMatched.length === q.pairs.length) {
        if (pairHadMistake) {
          // Still mastered the board, count attempt and allow continue
          playCorrectSound(soundEnabled);
          setStatus('correct');
          setFeedbackTitle('എല്ലാ ജോഡികളും പൂർത്തിയാക്കി!');
          setFeedbackBody(q.summaryMl);
        } else {
          handleCorrectOutcome('എല്ലാ ജോഡികളും കൃത്യമായി ചേർത്തു!', q.summaryMl);
        }
      }
    } else {
      playWrongSound(soundEnabled);
      triggerShake();
      setPairWrongFlash({ ar: arId, ml: mlId });
      onLoseHeart();
      if (!pairHadMistake) {
        setPairHadMistake(true);
        setTotalGradedAttempts((c) => c + 1);
        pushToReviewQueue(q, q.promptMl);
      }
      setTimeout(() => {
        setPairWrongFlash(null);
        setSelectedArabicId(null);
        setSelectedMlId(null);
      }, 460);
    }
  };

  const handlePairSelectArabic = (q: PairMatchQuestion, id: string) => {
    if (matchedIds.includes(id) || status !== 'idle' || pairWrongFlash) return;
    const pairItem = q.pairs.find((p) => p.id === id);
    if (pairItem) {
      void speakArabicExample(pairItem.arabic, {
        id: `pair-${q.id}-${id}`,
        forceReplay: true,
      });
    }
    playTapSound(soundEnabled);
    if (selectedMlId) {
      tryMatchPair(q, id, selectedMlId);
    } else {
      setSelectedArabicId((prev) => (prev === id ? null : id));
    }
  };

  const handlePairSelectMl = (q: PairMatchQuestion, id: string) => {
    if (matchedIds.includes(id) || status !== 'idle' || pairWrongFlash) return;
    playTapSound(soundEnabled);
    if (selectedArabicId) {
      tryMatchPair(q, selectedArabicId, id);
    } else {
      setSelectedMlId((prev) => (prev === id ? null : id));
    }
  };

  // --- Batch 2 Handlers ---
  const handleAssignBucketItem = (q: BucketSortQuestion, bucketId: string) => {
    if (status !== 'idle') return;
    const unplaced = q.items.filter((i) => !bucketAssignments[i.id]);
    const targetId =
      activeBucketItemId && !bucketAssignments[activeBucketItemId]
        ? activeBucketItemId
        : unplaced[0]?.id;
    if (!targetId) return;

    const nextAssignments = { ...bucketAssignments, [targetId]: bucketId };
    setBucketAssignments(nextAssignments);

    const nextRemaining = q.items.filter((i) => !nextAssignments[i.id]);
    setActiveBucketItemId(nextRemaining[0]?.id ?? null);
  };

  const handleRemoveBucketItem = (itemId: string) => {
    if (status !== 'idle') return;
    setBucketAssignments((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setActiveBucketItemId(itemId);
  };

  const handleCheckBucketSort = (q: BucketSortQuestion) => {
    const correctItems = q.items.filter((i) => bucketAssignments[i.id] === i.bucketId);
    if (correctItems.length === q.items.length) {
      handleCorrectOutcome('എല്ലാ പദങ്ങളും കൃത്യമായി തരംതിരിച്ചു!', q.explanationMl);
    } else {
      handleWrongOutcome(
        `${correctItems.length} / ${q.items.length} ശരിയാണ് — ചുവപ്പ് അടയാളമുള്ളവ ശ്രദ്ധിക്കുക`,
        q.explanationMl,
        q.promptMl
      );
    }
  };

  const handleCheckEndingBuilder = (q: EndingBuilderQuestion) => {
    const chosen = q.options.find((o) => o.id === selectedOptionId);
    if (!chosen) return;
    if (chosen.isCorrect) {
      handleCorrectOutcome(
        `കൃത്യമായ ഇഅ്‌റാബ്! (${chosen.completedWordAr})`,
        chosen.reasonMl || q.explanationMl
      );
      if (soundEnabled) {
        setTimeout(() => {
          void speakArabicExample(q.fullCorrectSentenceAr, {
            id: `ending-done-${currentItem.instanceKey}`,
            rate: 0.92,
            forceReplay: true,
          });
        }, 300);
      }
    } else {
      const correctOpt = q.options.find((o) => o.isCorrect);
      handleWrongOutcome(
        `ശരിയായ രൂപം: ${correctOpt?.completedWordAr || ''}`,
        `${chosen.reasonMl} ${q.explanationMl}`,
        q.promptMl
      );
    }
  };

  const handleTapWordTapToken = (q: WordTapQuestion, idx: number) => {
    if (status !== 'idle') return;
    setTappedTokenIdx(idx);
    const token = q.tokens[idx];
    if (token.isTarget) {
      handleCorrectOutcome(
        `കൃത്യമായി കണ്ടെത്തി: ${token.text}`,
        token.irabMl ? `${token.irabMl} — ${q.explanationMl}` : q.explanationMl
      );
    } else {
      const targetWords = q.tokens
        .filter((t) => t.isTarget)
        .map((t) => t.text)
        .join(' ، ');
      handleWrongOutcome(
        `ശരിയായ പദം: ${targetWords}`,
        q.explanationMl,
        q.promptMl
      );
    }
  };

  const handleCheckAudioBaytQuiz = (q: AudioBaytQuizQuestion) => {
    stopAllAudio();
    const chosen = q.options.find((o) => o.id === selectedOptionId);
    if (!chosen) return;
    if (chosen.isCorrect) {
      handleCorrectOutcome(
        `ശരിയുത്തരം! (ബൈത്ത് ${chosen.baytNumber})`,
        q.explanationMl
      );
    } else {
      const correctOpt = q.options.find((o) => o.isCorrect);
      handleWrongOutcome(
        `ശരിയായ ബൈത്ത് (${correctOpt?.baytNumber ?? q.baytNumber}): ${correctOpt?.hemistich1 || ''}`,
        q.explanationMl,
        q.promptMl
      );
    }
  };

  const handleCompleteLightningRound = (
    q: LightningRoundQuestion,
    result: LightningRoundResult
  ) => {
    if (result.bonusXp > 0) {
      setLightningBonusXp((prev) => prev + result.bonusXp);
    }
    if (result.correctCount > 0) {
      handleCorrectOutcome(
        `ലൈറ്റ്നിംഗ് പൂർത്തിയായി: ${result.correctCount}/${result.totalCount} ശരി (+${result.bonusXp} ബോണസ് XP!)`,
        q.summaryMl
      );
    } else {
      handleWrongOutcome(
        `സമയം കഴിഞ്ഞു (${result.correctCount}/${result.totalCount} ശരി)`,
        q.summaryMl,
        q.titleMl
      );
    }
  };

  const handleAdvance = () => {
    if (currentIndex + 1 >= queue.length) {
      playFanfareSound(soundEnabled);
      setCompleted(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const accuracy = useMemo(() => {
    if (totalGradedAttempts === 0) return 100;
    return Math.min(100, Math.round((correctFirstTryCount / totalGradedAttempts) * 100));
  }, [correctFirstTryCount, totalGradedAttempts]);

  // --- Completed Celebration View ---
  if (completed) {
    const bonusXp = accuracy >= 90 ? 10 : 0;
    const totalXp = lesson.xpReward + bonusXp + lightningBonusXp;
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center animate-pop">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
            <Award className="h-11 w-11" />
          </div>
          <p className="font-arabic text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-1" dir="rtl">
            أَحْسَنْتَ! بَارَكَ اللَّهُ فِيكَ
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            പാഠം പൂർത്തിയാക്കി!
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            {lesson.titleMl} ({lesson.baytRangeLabel})
          </p>

          <div className="grid grid-cols-2 gap-3 mb-7">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30 p-4">
              <div className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1">നേടിയ XP</div>
              <div className="text-3xl font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                +{totalXp}
              </div>
              {(bonusXp > 0 || lightningBonusXp > 0) && (
                <div className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-0.5 space-y-0.5">
                  {bonusXp > 0 && <div>+10 കൃത്യത ബോണസ്</div>}
                  {lightningBonusXp > 0 && <div>+{lightningBonusXp} ലൈറ്റ്നിംഗ് 2x ബോണസ്</div>}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/30 p-4">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">കൃത്യത</div>
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {accuracy}%
              </div>
              <div className="text-xs text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                {queue.length} ഘട്ടങ്ങൾ
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onComplete({ xpEarned: totalXp, accuracy, lessonId: lesson.id })}
            className="w-full min-h-[52px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base border-b-4 border-emerald-800 active:border-b-0 active:translate-y-1 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>പഠന പാതയിലേക്ക് തുടരുക</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  // --- Out of Hearts Modal ---
  const isOutOfHearts = hearts <= 0 && status !== 'correct';

  const progressPct = Math.round(((currentIndex + (status === 'correct' ? 1 : 0)) / queue.length) * 100);

  const canSubmitPrimary = (() => {
    if (!currentQuestion) return false;
    if (currentQuestion.type === 'word_bank') return selectedBankIndices.length > 0;
    if (currentQuestion.type === 'example_detective') return selectedOptionId !== null;
    if (currentQuestion.type === 'fill_blank') return selectedOptionId !== null;
    if (currentQuestion.type === 'bucket_sort') {
      return Object.keys(bucketAssignments).length === currentQuestion.items.length;
    }
    if (currentQuestion.type === 'ending_builder') return selectedOptionId !== null;
    if (currentQuestion.type === 'audio_bayt_quiz') return selectedOptionId !== null;
    return false;
  })();

  const handlePrimaryAction = () => {
    if (!currentQuestion) return;
    if (currentQuestion.type === 'micro_learn') {
      playTapSound(soundEnabled);
      handleAdvance();
      return;
    }
    if (status !== 'idle') {
      handleAdvance();
      return;
    }
    if (currentQuestion.type === 'word_bank') handleCheckWordBank(currentQuestion);
    else if (currentQuestion.type === 'example_detective') handleCheckDetective(currentQuestion);
    else if (currentQuestion.type === 'fill_blank') handleCheckFillBlank(currentQuestion);
    else if (currentQuestion.type === 'bucket_sort') handleCheckBucketSort(currentQuestion);
    else if (currentQuestion.type === 'ending_builder') handleCheckEndingBuilder(currentQuestion);
    else if (currentQuestion.type === 'audio_bayt_quiz') handleCheckAudioBaytQuiz(currentQuestion);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Lesson Progress Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            aria-label="പാഠത്തിൽ നിന്ന് പുറത്തുകടക്കുക"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex-1">
            <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(5, progressPct)}%` }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="truncate">{lesson.titleMl}</span>
              <span className="tabular-nums shrink-0 ml-2">
                {currentIndex + 1} / {queue.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'ശബ്ദം നിശബ്ദമാക്കുക' : 'ശബ്ദം ഓണാക്കുക'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold tabular-nums px-1">
            <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
            <span>{hearts}</span>
          </div>
        </div>
      </header>

      {/* Main Question Stage */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-6 pb-40">
        {currentQuestion && (
          <div
            key={currentItem.instanceKey}
            className={`animate-pop ${shakeTrigger ? 'animate-shake' : ''}`}
          >
            {/* Clean unboxed metadata kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                {GAME_TYPE_LABEL[currentQuestion.type]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lesson.baytRangeLabel}</span>
              {currentItem.isRetry && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 dark:text-amber-400 font-semibold">
                    ആവർത്തന ചോദ്യം (തെറ്റ് തിരുത്താം)
                  </span>
                </>
              )}
            </div>

            {/* 1. MICRO-LEARN CARD */}
            {currentQuestion.type === 'micro_learn' && (
              <MicroLearnView question={currentQuestion} />
            )}

            {/* 2. WORD BANK */}
            {currentQuestion.type === 'word_bank' && (
              <WordBankView
                question={currentQuestion}
                pool={wordBankPool}
                selectedIndices={selectedBankIndices}
                disabled={status !== 'idle'}
                onSelectPoolIndex={(idx) => {
                  const word = wordBankPool[idx];
                  if (word) {
                    void speakArabicExample(word, {
                      id: `wb-${currentItem.instanceKey}-pool-${idx}`,
                      forceReplay: true,
                    });
                  }
                  playTapSound(soundEnabled);
                  setSelectedBankIndices((prev) => [...prev, idx]);
                }}
                onRemoveSelectedPos={(pos) => {
                  const poolIdx = selectedBankIndices[pos];
                  const word = poolIdx !== undefined ? wordBankPool[poolIdx] : undefined;
                  if (word) {
                    void speakArabicExample(word, {
                      id: `wb-${currentItem.instanceKey}-tray-${poolIdx}`,
                      forceReplay: true,
                    });
                  }
                  playTapSound(soundEnabled);
                  setSelectedBankIndices((prev) => prev.filter((_, i) => i !== pos));
                }}
                onUndo={() => {
                  playTapSound(soundEnabled);
                  setSelectedBankIndices((prev) => prev.slice(0, -1));
                }}
                onClear={() => {
                  playTapSound(soundEnabled);
                  setSelectedBankIndices([]);
                }}
              />
            )}

            {/* 3. EXAMPLE DETECTIVE */}
            {currentQuestion.type === 'example_detective' && (
              <ExampleDetectiveView
                question={currentQuestion}
                selectedId={selectedOptionId}
                status={status}
                showMeanings={showDetectiveMeanings || status !== 'idle'}
                onToggleMeanings={() => setShowDetectiveMeanings((v) => !v)}
                onSelect={(id) => {
                  if (status !== 'idle') return;
                  playTapSound(soundEnabled);
                  setSelectedOptionId(id);
                }}
              />
            )}

            {/* 4. SPOT & FIX I'RAB */}
            {currentQuestion.type === 'spot_fix' && (
              <SpotFixView
                question={currentQuestion}
                tappedIdx={tappedTokenIdx}
                status={status}
                onTapToken={(idx) => handleTapSpotFixToken(currentQuestion, idx)}
              />
            )}

            {/* 5. RAPID PAIR MATCH */}
            {currentQuestion.type === 'pair_match' && (
              <PairMatchView
                question={currentQuestion}
                arabicItems={shuffledPairColumns.arabic}
                mlItems={shuffledPairColumns.ml}
                selectedArabicId={selectedArabicId}
                selectedMlId={selectedMlId}
                matchedIds={matchedIds}
                wrongFlash={pairWrongFlash}
                onSelectArabic={(id) => handlePairSelectArabic(currentQuestion, id)}
                onSelectMl={(id) => handlePairSelectMl(currentQuestion, id)}
              />
            )}

            {/* 6. FILL IN THE BAYT / RULE QUIZ */}
            {currentQuestion.type === 'fill_blank' && (
              <FillBlankView
                question={currentQuestion}
                selectedId={selectedOptionId}
                status={status}
                onSelect={(id) => {
                  if (status !== 'idle') return;
                  playTapSound(soundEnabled);
                  setSelectedOptionId(id);
                }}
              />
            )}

            {/* 7. GRAMMAR BUCKET SORT */}
            {currentQuestion.type === 'bucket_sort' && (
              <BucketSortView
                question={currentQuestion}
                assignments={bucketAssignments}
                activeItemId={activeBucketItemId}
                status={status}
                soundEnabled={soundEnabled}
                onSelectActiveItem={(itemId) => setActiveBucketItemId(itemId)}
                onAssignToBucket={(bucketId) => handleAssignBucketItem(currentQuestion, bucketId)}
                onRemoveFromBucket={handleRemoveBucketItem}
                onResetAll={() => {
                  setBucketAssignments({});
                  setActiveBucketItemId(currentQuestion.items[0]?.id ?? null);
                }}
              />
            )}

            {/* 8. ENDING SELECTOR / HARAKAH BUILDER */}
            {currentQuestion.type === 'ending_builder' && (
              <EndingBuilderView
                question={currentQuestion}
                selectedId={selectedOptionId}
                status={status}
                onSelect={(id) => {
                  if (status !== 'idle') return;
                  playTapSound(soundEnabled);
                  setSelectedOptionId(id);
                }}
              />
            )}

            {/* 9. WORD TAPPER / I'RAB DETECTIVE */}
            {currentQuestion.type === 'word_tap' && (
              <WordTapView
                question={currentQuestion}
                tappedIdx={tappedTokenIdx}
                status={status}
                onTapToken={(idx) => handleTapWordTapToken(currentQuestion, idx)}
              />
            )}

            {/* 10. LISTEN & IDENTIFY THE BAYT */}
            {currentQuestion.type === 'audio_bayt_quiz' && (
              <AudioBaytQuizView
                question={currentQuestion}
                selectedId={selectedOptionId}
                status={status}
                onSelect={(id) => {
                  if (status !== 'idle') return;
                  playTapSound(soundEnabled);
                  setSelectedOptionId(id);
                }}
              />
            )}

            {/* 11. 15-SECOND LIGHTNING COMBO */}
            {currentQuestion.type === 'lightning_round' && (
              <LightningRoundView
                question={currentQuestion}
                soundEnabled={soundEnabled}
                onCompleteRound={(result) =>
                  handleCompleteLightningRound(currentQuestion, result)
                }
              />
            )}
          </div>
        )}
      </main>

      {/* Bottom Sticky Action & Feedback Bar */}
      <footer
        className={`fixed bottom-0 left-0 right-0 z-30 border-t transition-colors ${
          status === 'correct'
            ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/95 dark:border-emerald-800'
            : status === 'wrong'
            ? 'bg-rose-50 border-rose-200 dark:bg-rose-950/95 dark:border-rose-800'
            : 'bg-white/95 border-slate-200 dark:bg-slate-900/95 dark:border-slate-800 backdrop-blur-md'
        }`}
      >
        <div className="max-w-3xl mx-auto px-4 py-3.5 pb-safe">
          {status !== 'idle' && (
            <div className="mb-3 flex items-start gap-3">
              {status === 'correct' ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-6 w-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`font-bold text-sm sm:text-base ${
                    status === 'correct'
                      ? 'text-emerald-800 dark:text-emerald-200'
                      : 'text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {feedbackTitle}
                </p>
                <p
                  className={`text-xs sm:text-sm mt-0.5 leading-relaxed ${
                    status === 'correct'
                      ? 'text-emerald-900/85 dark:text-emerald-100/85'
                      : 'text-rose-900/85 dark:text-rose-100/85'
                  }`}
                >
                  {feedbackBody}
                </p>
              </div>
            </div>
          )}

          {/* Action CTA */}
          {currentQuestion?.type === 'micro_learn' ? (
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full min-h-[50px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>മനസ്സിലായി, പരിശീലനം തുടങ്ങാം</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : status !== 'idle' ? (
            <button
              type="button"
              onClick={handleAdvance}
              className={`w-full min-h-[50px] rounded-2xl text-white font-bold text-base border-b-4 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                status === 'correct'
                  ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-800'
                  : 'bg-rose-600 hover:bg-rose-700 border-rose-800'
              }`}
            >
              <span>{currentIndex + 1 >= queue.length ? 'ഫലം കാണുക' : 'അടുത്ത ചോദ്യം'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : currentQuestion?.type === 'spot_fix' ||
            currentQuestion?.type === 'pair_match' ||
            currentQuestion?.type === 'word_tap' ||
            currentQuestion?.type === 'lightning_round' ? (
            <div className="text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-2">
              {currentQuestion.type === 'spot_fix'
                ? 'തെറ്റുള്ള അറബി പദത്തിൽ നേരിട്ട് തൊടുക'
                : currentQuestion.type === 'word_tap'
                ? 'നിയമത്തിന് അനുയോജ്യമായ അറബി പദത്തിൽ നേരിട്ട് തൊടുക'
                : currentQuestion.type === 'lightning_round'
                ? '15 സെക്കൻഡിനുള്ളിൽ വേഗത്തിൽ ഉത്തരം നൽകുക — തുടർച്ചയായ ശരിക്ക് 2x XP!'
                : `ജോഡികൾ ചേർക്കുക (${matchedIds.length} / ${currentQuestion.pairs.length} പൂർത്തിയായി)`}
            </div>
          ) : (
            <button
              type="button"
              disabled={!canSubmitPrimary}
              onClick={handlePrimaryAction}
              className={`w-full min-h-[50px] rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2 ${
                canSubmitPrimary
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5 cursor-pointer'
                  : 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>ഉത്തരം പരിശോധിക്കുക</span>
            </button>
          )}
        </div>
      </footer>

      {/* Out of Hearts Recovery Modal */}
      {isOutOfHearts && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center animate-pop">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Heart className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              ഹൃദയങ്ങൾ തീർന്നു!
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              തെറ്റുകൾ പഠനത്തിന്റെ ഭാഗമാണ്. ഹൃദയങ്ങൾ പുനഃസ്ഥാപിച്ച് ഈ പാഠം തുടരുകയോ, പിന്നീട് ശ്രമിക്കുകയോ ചെയ്യാം.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playMatchSound(soundEnabled);
                  onRefillHearts();
                }}
                className="w-full min-h-[48px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                <span>5 ഹൃദയങ്ങൾ പുനഃസ്ഥാപിച്ച് തുടരുക</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full min-h-[44px] rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                പഠന പാതയിലേക്ക് മടങ്ങുക
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// =================== SUB-VIEWS FOR ALL 6 GAME MODES ===================

const MicroLearnView: React.FC<{ question: MicroLearnQuestion }> = ({ question }) => {
  const audioState = useAudioPlaybackState();

  return (
    <div className="space-y-5">
      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
        {question.titleMl}
      </h2>

      {/* Bayts Showcase Card with Hybrid Poetic Audio Controls */}
      <div className="rounded-3xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        {question.bayts.map((b, idx) => {
          const playbackId = `micro-${question.id}-bayt-${b.number ?? idx}`;
          const isThisPlaying = audioState.isPlaying && audioState.activeId === playbackId;
          const activeHalf = isThisPlaying ? audioState.activeHemistich : null;

          return (
            <div
              key={idx}
              className={`${idx > 0 ? 'pt-5 border-t border-slate-100 dark:border-slate-800' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {b.number ? `ബൈത്ത് ${b.number}` : `വരി ${idx + 1}`}
                </span>
                <BaytAudioControls
                  playbackId={playbackId}
                  baytNumber={b.number}
                  hemistich1={b.hemistich1}
                  hemistich2={b.hemistich2}
                  audioStart={b.audioStart}
                  audioEnd={b.audioEnd}
                  compact
                />
              </div>
              <div
                dir="rtl"
                className="font-arabic text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-6 text-center"
              >
                <p
                  className={`rounded-xl px-2 py-1 transition-colors ${
                    activeHalf === 1
                      ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60'
                      : ''
                  }`}
                >
                  {b.hemistich1}
                </p>
                <p
                  className={`rounded-xl px-2 py-1 transition-colors ${
                    activeHalf === 2
                      ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60'
                      : ''
                  }`}
                >
                  {b.hemistich2}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Malayalam Meaning & Rule */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div>
          <h3 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">
            മലയാളം ആശയം
          </h3>
          <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
            {question.meaningMl}
          </p>
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-1">
            വ്യാകരണ നിയമം (ലളിതമായി)
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {question.ruleMl}
          </p>
        </div>
      </div>

      {/* 3 Examples (Quran, Alfiyyah, Everyday) */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
          3 ഉദാഹരണങ്ങളിലൂടെ ഉറപ്പിക്കാം
        </h3>
        <div className="grid grid-cols-1 gap-2.5">
          {question.examples.map((ex, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {ex.category} ഉദാഹരണം
                </div>
                <p
                  dir="rtl"
                  className="font-arabic-ui text-lg sm:text-xl font-bold text-slate-900 dark:text-white text-right"
                >
                  {ex.arabic}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ex.malayalam}
                </p>
              </div>
              <SpeakButton text={ex.arabic} size="sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const WordBankView: React.FC<{
  question: WordBankQuestion;
  pool: string[];
  selectedIndices: number[];
  disabled: boolean;
  onSelectPoolIndex: (idx: number) => void;
  onRemoveSelectedPos: (pos: number) => void;
  onUndo: () => void;
  onClear: () => void;
}> = ({
  question,
  pool,
  selectedIndices,
  disabled,
  onSelectPoolIndex,
  onRemoveSelectedPos,
  onUndo,
  onClear,
}) => {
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

      {/* Answer Construction Tray (RTL) */}
      <div className="rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 min-h-[120px] flex flex-col justify-between gap-4">
        <div dir="rtl" className="flex flex-wrap items-center gap-2.5 min-h-[56px]">
          {selectedIndices.length === 0 ? (
            <span className="text-sm text-slate-400 dark:text-slate-500 font-ml w-full text-center" dir="ltr">
              താഴെയുള്ള അറബി പദങ്ങൾ ശരിയായ ക്രമത്തിൽ തൊട്ട് ഇവിടെ ചേർക്കുക
            </span>
          ) : (
            selectedIndices.map((poolIdx, pos) => (
              <button
                key={`${poolIdx}-${pos}`}
                type="button"
                disabled={disabled}
                onClick={() => onRemoveSelectedPos(pos)}
                className="font-arabic-ui text-xl sm:text-2xl font-bold px-4 py-2 min-h-[48px] rounded-2xl border border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200 border-b-4 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 transition-all cursor-pointer disabled:cursor-default"
              >
                {pool[poolIdx]}
              </button>
            ))
          )}
        </div>

        {selectedIndices.length > 0 && !disabled && (
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>തിരിച്ചെടുക്കുക</span>
            </button>
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>മായ്ക്കുക</span>
            </button>
          </div>
        )}
      </div>

      {/* Scrambled Word Bank */}
      <div dir="rtl" className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        {pool.map((word, idx) => {
          const isUsed = selectedIndices.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              disabled={isUsed || disabled}
              onClick={() => onSelectPoolIndex(idx)}
              className={`font-arabic-ui text-xl sm:text-2xl font-bold px-4 py-2.5 min-h-[50px] rounded-2xl border transition-all ${
                isUsed
                  ? 'border-slate-200 bg-slate-100 text-transparent dark:border-slate-800 dark:bg-slate-900/60 select-none cursor-default'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-b-4 hover:border-emerald-400 active:border-b active:translate-y-0.5 cursor-pointer'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const ExampleDetectiveView: React.FC<{
  question: ExampleDetectiveQuestion;
  selectedId: string | null;
  status: 'idle' | 'correct' | 'wrong';
  showMeanings: boolean;
  onToggleMeanings: () => void;
  onSelect: (id: string) => void;
}> = ({ question, selectedId, status, showMeanings, onToggleMeanings, onSelect }) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p dir="rtl" className="font-arabic-ui text-lg font-bold text-emerald-700 dark:text-emerald-400 text-right sm:text-left">
            {question.ruleLabelAr}
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {question.promptMl}
          </h2>
        </div>

        {status === 'idle' && (
          <button
            type="button"
            onClick={onToggleMeanings}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-emerald-400 transition-colors cursor-pointer shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{showMeanings ? 'അർത്ഥം മറയ്ക്കുക' : 'മലയാളം സൂചന'}</span>
          </button>
        )}
      </div>

      <div className="space-y-3">
        {question.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          const optPlaybackId = `detective-${question.id}-${opt.id}`;
          let cardStyle =
            'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-600';
          if (status === 'idle' && isSelected) {
            cardStyle =
              'border-emerald-500 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20';
          } else if (status !== 'idle') {
            if (opt.isCorrect) {
              cardStyle = 'border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/50';
            } else if (isSelected && !opt.isCorrect) {
              cardStyle = 'border-rose-500 bg-rose-50 dark:border-rose-500 dark:bg-rose-950/50';
            } else {
              cardStyle = 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 opacity-70';
            }
          }

          const handleCardTap = () => {
            void speakArabicExample(opt.arabic, {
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
              onClick={handleCardTap}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardTap();
                }
              }}
              className={`w-full rounded-2xl border-2 border-b-4 p-4 transition-all flex items-center justify-between gap-3 ${cardStyle} ${
                status === 'idle' ? 'cursor-pointer active:translate-y-0.5' : 'cursor-pointer'
              }`}
            >
              <SpeakButton
                text={opt.arabic}
                size="sm"
                playbackId={optPlaybackId}
                forceReplay
              />
              <div className="flex-1 min-w-0 text-right">
                <p dir="rtl" className="font-arabic-ui text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {opt.arabic}
                </p>
                {showMeanings && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 text-left" dir="ltr">
                    {opt.meaningMl}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SpotFixView: React.FC<{
  question: SpotFixQuestion;
  tappedIdx: number | null;
  status: 'idle' | 'correct' | 'wrong';
  onTapToken: (idx: number) => void;
}> = ({ question, tappedIdx, status, onTapToken }) => {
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

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-5">
        <div dir="rtl" className="flex flex-wrap items-center justify-center gap-3">
          {question.tokens.map((token, idx) => {
            const isRevealedFix = status !== 'idle' && token.isWrong;
            const isWronglyTapped = status === 'wrong' && tappedIdx === idx && !token.isWrong;

            let tokenClasses =
              'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40';
            if (isRevealedFix) {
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
                disabled={status !== 'idle'}
                onClick={() => onTapToken(idx)}
                className={`font-arabic text-3xl sm:text-4xl font-bold px-5 py-3 min-h-[60px] rounded-2xl border-2 border-b-4 transition-all ${tokenClasses} ${
                  status === 'idle' ? 'cursor-pointer active:translate-y-0.5' : 'cursor-default'
                }`}
              >
                {isRevealedFix && token.correctedText ? (
                  <span className="inline-flex flex-col items-center">
                    <span className="text-xs line-through text-rose-500 font-arabic-ui leading-none mb-1">
                      {token.text}
                    </span>
                    <span>{token.correctedText}</span>
                  </span>
                ) : (
                  token.text
                )}
              </button>
            );
          })}
        </div>

        {status !== 'idle' && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center">
            <SpeakButton text={question.correctedFullSentence} label="ശരിയായ വാക്യം കേൾക്കുക" />
          </div>
        )}
      </div>
    </div>
  );
};

const PairMatchView: React.FC<{
  question: PairMatchQuestion;
  arabicItems: PairMatchQuestion['pairs'];
  mlItems: PairMatchQuestion['pairs'];
  selectedArabicId: string | null;
  selectedMlId: string | null;
  matchedIds: string[];
  wrongFlash: { ar: string; ml: string } | null;
  onSelectArabic: (id: string) => void;
  onSelectMl: (id: string) => void;
}> = ({
  question,
  arabicItems,
  mlItems,
  selectedArabicId,
  selectedMlId,
  matchedIds,
  wrongFlash,
  onSelectArabic,
  onSelectMl,
}) => {
  return (
    <div className="space-y-5">
      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
        {question.promptMl}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Arabic Column */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            അറബി ഉദാഹരണം
          </div>
          {arabicItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedArabicId === item.id;
            const isWrong = wrongFlash?.ar === item.id;

            let cls =
              'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:border-emerald-400';
            if (isMatched) {
              cls =
                'border-emerald-300 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700/60 dark:text-emerald-400/50 opacity-60 cursor-default';
            } else if (isWrong) {
              cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200';
            } else if (isSelected) {
              cls =
                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/20';
            }

            return (
              <button
                key={item.id}
                type="button"
                disabled={isMatched}
                onClick={() => onSelectArabic(item.id)}
                dir="rtl"
                className={`w-full min-h-[60px] px-4 py-3 rounded-2xl border-2 border-b-4 font-arabic-ui text-xl font-bold transition-all text-center cursor-pointer ${cls}`}
              >
                {item.arabic}
              </button>
            );
          })}
        </div>

        {/* Malayalam Meaning / Term Column */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            വ്യാകരണ നിയമം / അർത്ഥം
          </div>
          {mlItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedMlId === item.id;
            const isWrong = wrongFlash?.ml === item.id;

            let cls =
              'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-emerald-400';
            if (isMatched) {
              cls =
                'border-emerald-300 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700/60 dark:text-emerald-400/50 opacity-60 cursor-default';
            } else if (isWrong) {
              cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200';
            } else if (isSelected) {
              cls =
                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/20';
            }

            return (
              <button
                key={item.id}
                type="button"
                disabled={isMatched}
                onClick={() => onSelectMl(item.id)}
                className={`w-full min-h-[60px] px-4 py-3 rounded-2xl border-2 border-b-4 text-sm font-semibold transition-all text-left cursor-pointer leading-snug ${cls}`}
              >
                {item.matchMl}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const FillBlankView: React.FC<{
  question: FillBlankQuestion;
  selectedId: string | null;
  status: 'idle' | 'correct' | 'wrong';
  onSelect: (id: string) => void;
}> = ({ question, selectedId, status, onSelect }) => {
  const selectedOpt = question.options.find((o) => o.id === selectedId);
  const fullPreview = `${question.sentenceBefore} ${selectedOpt?.arabic || '______'} ${question.sentenceAfter}`.trim();

  return (
    <div className="space-y-5">
      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
        {question.promptMl}
      </h2>

      {/* Bayt Prompt Box */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-3">
        <p dir="rtl" className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-loose">
          <span>{question.sentenceBefore} </span>
          <span
            className={`inline-block px-3 py-0.5 mx-1 rounded-xl border-b-2 transition-colors ${
              selectedOpt
                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-slate-100 border-slate-400 text-slate-400 dark:bg-slate-800 dark:border-slate-600'
            }`}
          >
            {selectedOpt ? selectedOpt.arabic : '______'}
          </span>
          {question.sentenceAfter && <span> {question.sentenceAfter}</span>}
        </p>

        {question.secondHemistich && (
          <p dir="rtl" className="font-arabic text-xl sm:text-2xl text-slate-500 dark:text-slate-400">
            {question.secondHemistich}
          </p>
        )}

        {status !== 'idle' && (
          <div className="pt-2 flex justify-center">
            <SpeakButton text={fullPreview} size="sm" label="കേൾക്കുക" />
          </div>
        )}
      </div>

      {/* 4 Choice Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          let cls =
            'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400';
          if (status === 'idle' && isSelected) {
            cls =
              'border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/50 ring-2 ring-emerald-500/20';
          } else if (status !== 'idle') {
            if (opt.isCorrect) {
              cls = 'border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/50';
            } else if (isSelected && !opt.isCorrect) {
              cls = 'border-rose-500 bg-rose-50 dark:border-rose-500 dark:bg-rose-950/50';
            } else {
              cls = 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 opacity-65';
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                void speakArabicExample(opt.arabic, {
                  id: `fill-${question.id}-${opt.id}`,
                  forceReplay: true,
                });
                if (status === 'idle') {
                  onSelect(opt.id);
                }
              }}
              className={`rounded-2xl border-2 border-b-4 p-4 text-center transition-all min-h-[72px] flex flex-col items-center justify-center ${cls} ${
                status === 'idle' ? 'cursor-pointer active:translate-y-0.5' : 'cursor-pointer'
              }`}
            >
              <span dir="rtl" className="font-arabic-ui text-2xl font-bold text-slate-900 dark:text-white">
                {opt.arabic}
              </span>
              {opt.sublabelMl && status !== 'idle' && (
                <span className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {opt.sublabelMl}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
