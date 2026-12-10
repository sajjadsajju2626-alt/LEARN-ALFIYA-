import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { BAYT_LIBRARY } from '../data/curriculum';
import { stopAllAudio, stripArabicTashkeel } from '../utils/audio';
import { BaytAudioControls, useAudioPlaybackState } from './SpeakButton';

type HifzMode = 'show_all' | 'hide_second' | 'hide_all';

export const BaytLibrary: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<
    'all' | 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5' | 'unit-6'
  >('all');
  const [hifzMode, setHifzMode] = useState<HifzMode>('show_all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const audioState = useAudioPlaybackState();

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  const filteredBayts = useMemo(() => {
    const qRaw = searchQuery.trim().toLowerCase();
    const qStripped = stripArabicTashkeel(qRaw);

    return BAYT_LIBRARY.filter((b) => {
      if (unitFilter !== 'all' && b.unitId !== unitFilter) return false;
      if (!qRaw) return true;

      const arCombined = stripArabicTashkeel(`${b.hemistich1} ${b.hemistich2} ${b.unitTitleAr}`);
      const mlCombined = `${b.translationMl} ${b.grammarNoteMl} ${b.unitTitleMl} ബൈത്ത് ${b.number}`.toLowerCase();

      return (
        arCombined.includes(qStripped) ||
        mlCombined.includes(qRaw) ||
        String(b.number) === qRaw
      );
    });
  }, [searchQuery, unitFilter]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          مَكْتَبَةُ الأَبْيَاتِ وَالْحِفْظُ · {BAYT_LIBRARY.length} ബൈത്തുകൾ
        </p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          ബൈത്ത് ലൈബ്രറിയും ഹിഫ്സ് പരിശീലനവും
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          ഓരോ ബൈത്തും ഉച്ചാരണത്തോടെ കേൾക്കുക, അർത്ഥം മനസ്സിലാക്കുക, അറബി പദങ്ങൾ മറച്ചുവെച്ച് ഓർമ്മശക്തി പരിശോധിക്കുക.
        </p>
      </div>

      {/* Search & Controls Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="h-4.5 w-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="അറബിയിലോ മലയാളത്തിലോ തിരയുക (ഉദാ: كلام, ഇസ്മ്, 5)..."
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="തിരയൽ മായ്ക്കുക"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter & Hifz Mode Toggles */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Unit Segmented Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'എല്ലാം' },
                { id: 'unit-1', label: 'യൂണിറ്റ് 1' },
                { id: 'unit-2', label: 'യൂണിറ്റ് 2' },
                { id: 'unit-3', label: 'യൂണിറ്റ് 3' },
                { id: 'unit-4', label: 'യൂണിറ്റ് 4' },
                { id: 'unit-5', label: 'യൂണിറ്റ് 5' },
                { id: 'unit-6', label: 'യൂണിറ്റ് 6' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setUnitFilter(tab.id)}
                className={`px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  unitFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Hifz Memory Toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900/60 overflow-x-auto">
            {(
              [
                { id: 'show_all', label: 'പൂർണ്ണ രൂപം' },
                { id: 'hide_second', label: 'രണ്ടാം പാദം മറയ്ക്കുക' },
                { id: 'hide_all', label: 'അറബി മറയ്ക്കുക (ഹിഫ്സ്)' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setHifzMode(mode.id);
                  setRevealedIds({});
                }}
                className={`px-2.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hifzMode === mode.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/50'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bayt Cards List */}
      {filteredBayts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            അനുയോജ്യമായ ബൈത്തുകൾ കണ്ടെത്തിയില്ല
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            മറ്റൊരു പദം നൽകി തിരയുകയോ ഫിൽട്ടർ മാറ്റുകയോ ചെയ്യുക.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBayts.map((bayt) => {
            const isRevealed = Boolean(revealedIds[bayt.id]);
            const hide1 = hifzMode === 'hide_all' && !isRevealed;
            const hide2 = (hifzMode === 'hide_second' || hifzMode === 'hide_all') && !isRevealed;
            const playbackId = `library-bayt-${bayt.number}`;
            const isThisBaytPlaying =
              audioState.isPlaying && audioState.activeId === playbackId;
            const activeHalf = isThisBaytPlaying ? audioState.activeHemistich : null;

            return (
              <article
                key={bayt.id}
                className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 space-y-4 transition-colors ${
                  isThisBaytPlaying
                    ? 'border-emerald-400 dark:border-emerald-600'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Header Metadata & Poetic Audio Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium flex flex-wrap items-center gap-2">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      ബൈത്ത് {bayt.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{bayt.unitTitleMl}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {hifzMode !== 'show_all' && (
                      <button
                        type="button"
                        onClick={() => toggleReveal(bayt.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isRevealed ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>മറയ്ക്കുക</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>കാണിക്കുക</span>
                          </>
                        )}
                      </button>
                    )}
                    <BaytAudioControls
                      playbackId={playbackId}
                      baytNumber={bayt.number}
                      hemistich1={bayt.hemistich1}
                      hemistich2={bayt.hemistich2}
                      audioStart={bayt.audioStart}
                      audioEnd={bayt.audioEnd}
                    />
                  </div>
                </div>

                {/* Arabic Bayt Display with Hifz Mask & Active Hemistich Focus */}
                <div
                  dir="rtl"
                  onClick={() => {
                    if (hifzMode !== 'show_all') toggleReveal(bayt.id);
                  }}
                  className={`rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 text-center ${
                    hifzMode !== 'show_all' ? 'cursor-pointer' : ''
                  }`}
                >
                  <p
                    className={`font-arabic text-2xl sm:text-[26px] font-bold transition-all rounded-xl px-2 py-1 ${
                      hide1
                        ? 'blur-md select-none text-slate-400 dark:text-slate-600'
                        : activeHalf === 1
                        ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100/60 dark:bg-emerald-950/60'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {bayt.hemistich1}
                  </p>
                  <p
                    className={`font-arabic text-2xl sm:text-[26px] font-bold transition-all rounded-xl px-2 py-1 ${
                      hide2
                        ? 'blur-md select-none text-slate-400 dark:text-slate-600'
                        : activeHalf === 2
                        ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100/60 dark:bg-emerald-950/60'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {bayt.hemistich2}
                  </p>
                </div>

                {/* Malayalam Meaning & Notes */}
                <div className="space-y-2">
                  <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                    {bayt.translationMl}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-amber-700 dark:text-amber-400">കുറിപ്പ്: </span>
                    {bayt.grammarNoteMl}
                  </p>
                </div>

                {/* Vocabulary Inline List (Unboxed metadata style) */}
                {bayt.keyWords.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {bayt.keyWords.map((kw, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5">
                        <span dir="rtl" className="font-arabic-ui text-sm font-bold text-slate-900 dark:text-slate-200">
                          {kw.ar}
                        </span>
                        <span>= {kw.ml}</span>
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
