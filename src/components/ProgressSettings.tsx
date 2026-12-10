import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Flame,
  Heart,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Unlock,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { UserProgress } from '../types/alfiyyah';
import { MAX_HEARTS, validateImportedProgress } from '../utils/storage';

interface ProgressSettingsProps {
  progress: UserProgress;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onToggleUnlockAll: () => void;
  onRefillHearts: () => void;
  onStartMistakesReview: () => void;
  onImportProgress: (data: UserProgress) => void;
  onRequestReset: () => void;
}

export const ProgressSettings: React.FC<ProgressSettingsProps> = ({
  progress,
  onToggleTheme,
  onToggleSound,
  onToggleUnlockAll,
  onRefillHearts,
  onStartMistakesReview,
  onImportProgress,
  onRequestReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleExportDownload = () => {
    const json = JSON.stringify(progress, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alfiyyah-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'ok', text: 'പുരോഗതി ബാക്കപ്പ് ഫയൽ ഡൗൺലോഡ് ചെയ്തു.' });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(progress, null, 2));
      setStatusMessage({ type: 'ok', text: 'പുരോഗതി JSON ക്ലിപ്പ്ബോർഡിലേക്ക് പകർത്തി.' });
    } catch {
      setStatusMessage({ type: 'err', text: 'പകർത്താൻ കഴിഞ്ഞില്ല; ഡൗൺലോഡ് ബട്ടൺ ഉപയോഗിക്കുക.' });
    }
  };

  const processImportText = (raw: string) => {
    const res = validateImportedProgress(raw);
    if (!res.ok) {
      setStatusMessage({ type: 'err', text: res.error });
      return;
    }
    onImportProgress(res.data);
    setPasteText('');
    setShowPasteBox(false);
    setStatusMessage({ type: 'ok', text: 'പഠന പുരോഗതി വിജയകരമായി പുനഃസ്ഥാപിച്ചു!' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        processImportText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const completionPct = Math.round(
    (progress.completedLessons.length / Math.max(1, ALL_LESSONS.length)) * 100
  );

  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          التَّقَدُّمُ وَالْإِعْدَادَاتُ
        </p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
          പുരോഗതിയും ക്രമീകരണങ്ങളും
        </h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">ആകെ XP</div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
            {progress.xp}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">ദൈനംദിന സ്ട്രീക്ക്</div>
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 mt-1 tabular-nums flex items-center gap-1.5">
            <Flame className="h-5 w-5 fill-orange-500 text-orange-500" />
            <span>{progress.streak}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">പൂർത്തിയായ പാഠങ്ങൾ</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {progress.completedLessons.length}/{ALL_LESSONS.length}
          </div>
          <div className="text-xs text-slate-400 mt-0.5 tabular-nums">{completionPct}%</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">ഹൃദയങ്ങൾ</div>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 tabular-nums flex items-center gap-1.5">
            <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
            <span>{progress.hearts}/{MAX_HEARTS}</span>
          </div>
          {progress.hearts < MAX_HEARTS && (
            <button
              type="button"
              onClick={onRefillHearts}
              className="mt-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              നിറയ്ക്കുക
            </button>
          )}
        </div>
      </div>

      {/* Mistakes Practice Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            തെറ്റുകളുടെ ആവർത്തന പരിശീലനം
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {progress.mistakes.length > 0
              ? `നിങ്ങൾ മുമ്പ് തെറ്റിച്ച ${progress.mistakes.length} ചോദ്യങ്ങൾ ഇവിടെ സൂക്ഷിച്ചിട്ടുണ്ട്.`
              : 'ഇതുവരെ തെറ്റുകൾ ഒന്നും രേഖപ്പെടുത്തിയിട്ടില്ല — മികച്ച പ്രകടനം!'}
          </p>
        </div>
        <button
          type="button"
          disabled={progress.mistakes.length === 0}
          onClick={onStartMistakesReview}
          className={`min-h-[46px] px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all ${
            progress.mistakes.length > 0
              ? 'bg-amber-500 hover:bg-amber-600 text-white border-b-4 border-amber-700 active:border-b-0 active:translate-y-0.5 cursor-pointer'
              : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="h-4 w-4" />
          <span>തെറ്റുകൾ പരിശീലിക്കാം</span>
        </button>
      </div>

      {/* Preferences */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {progress.theme === 'dark' ? (
              <Moon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            ) : (
              <Sun className="h-5 w-5 text-amber-500" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                തീം (ലൈറ്റ് / ഡാർക്ക് മോഡ്)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                രാത്രി പഠനത്തിന് ഡാർക്ക് മോഡ് ഉപയോഗിക്കാം
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-emerald-400 cursor-pointer whitespace-nowrap"
          >
            {progress.theme === 'dark' ? 'ലൈറ്റ് മോഡ്' : 'ഡാർക്ക് മോഡ്'}
          </button>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {progress.soundEnabled ? (
              <Volume2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <VolumeX className="h-5 w-5 text-slate-400" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                ശബ്ദ ഇഫക്റ്റുകൾ (Web Audio)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ശരി/തെറ്റ് ഉത്തരങ്ങൾക്കും വിജയാഘോഷത്തിനുമുള്ള ശബ്ദം
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              progress.soundEnabled
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {progress.soundEnabled ? 'ഓൺ' : 'ഓഫ്'}
          </button>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Unlock className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                സ്വതന്ത്ര പഠന മോഡ് (Unlock All)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                യൂണിറ്റ് 1–6 ലെ ഏത് പാഠത്തിലേക്കും നേരിട്ട് കയറി പരിശീലിക്കാൻ തുറക്കുക
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleUnlockAll}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              progress.unlockAllMode
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {progress.unlockAllMode ? 'തുറന്നു' : 'ക്രമത്തിൽ'}
          </button>
        </div>
      </div>

      {/* Export / Import Backup */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            പുരോഗതി ബാക്കപ്പ് (Export / Import)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            നിങ്ങളുടെ പഠന പുരോഗതി ഈ ബ്രൗസറിലെ localStorage-ൽ സുരക്ഷിതമാണ്. മറ്റൊരു ഉപകരണത്തിലേക്ക് മാറ്റാൻ JSON ഫയലായി Export/Import ചെയ്യാം.
          </p>
        </div>

        {statusMessage && (
          <div
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex items-center gap-2 ${
              statusMessage.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMessage.text}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportDownload}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold flex items-center gap-2 hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>ബാക്കപ്പ് ഡൗൺലോഡ്</span>
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center gap-2 hover:border-emerald-400 cursor-pointer whitespace-nowrap"
          >
            <Copy className="h-4 w-4" />
            <span>JSON പകർത്തുക</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center gap-2 hover:border-emerald-400 cursor-pointer whitespace-nowrap"
          >
            <Upload className="h-4 w-4" />
            <span>ഫയൽ Import ചെയ്യുക</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center gap-2 hover:border-emerald-400 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            <span>JSON പേസ്റ്റ് ചെയ്യുക</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {showPasteBox && (
          <div className="space-y-2.5 pt-2">
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder='{"xp": 120, "completedLessons": ["u1-l1"], ...}'
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="button"
              onClick={() => processImportText(pasteText)}
              disabled={!pasteText.trim()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              പുനഃസ്ഥാപിക്കുക
            </button>
          </div>
        )}
      </div>

      {/* Danger Zone: Reset */}
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-rose-800 dark:text-rose-300">
            ഡാറ്റ റീസെറ്റ് ചെയ്യുക
          </h2>
          <p className="text-xs text-rose-700/80 dark:text-rose-400/80 mt-0.5">
            തുടക്കം മുതൽ പുതുതായി പഠിക്കണമെങ്കിൽ എല്ലാ പുരോഗതിയും മായ്ക്കാം.
          </p>
        </div>
        <button
          type="button"
          onClick={onRequestReset}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 hover:bg-rose-600 hover:text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Trash2 className="h-4 w-4" />
          <span>പുരോഗതി മായ്ക്കുക</span>
        </button>
      </div>
    </div>
  );
};
