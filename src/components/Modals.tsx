import React from 'react';
import { AlertTriangle, BookOpen, Lock, Play, X } from 'lucide-react';
import { CHEAT_SHEET_SECTIONS } from '../data/curriculum';
import { Lesson, Unit, UpcomingUnitPreview } from '../types/alfiyyah';
import { stopAllAudio } from '../utils/audio';
import { SpeakButton } from './SpeakButton';

// 1. Unit Summary Modal (خلاصة الباب — നിയമ സംഗ്രഹം)
export const UnitSummaryModal: React.FC<{
  unit: Unit | null;
  pendingLesson?: Lesson | null;
  onClose: () => void;
  onStartPendingLesson?: (lesson: Lesson) => void;
}> = ({ unit, pendingLesson, onClose, onStartPendingLesson }) => {
  if (!unit) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pop"
      >
        {/* Drag handle for mobile */}
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mt-3" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              خُلَاصَةُ الْبَابِ · നിയമ സംഗ്രഹം · {unit.baytRange}
            </p>
            <h2 dir="rtl" className="font-arabic text-2xl font-bold text-slate-900 dark:text-white text-right sm:text-left mt-0.5">
              {unit.titleAr}
            </h2>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              {unit.titleMl}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="അടയ്ക്കുക"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {unit.summaryIntroMl}
          </p>

          <div className="space-y-6">
            {unit.summaryPoints.map((pt, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 sm:p-5 space-y-3"
              >
                <div>
                  <h3 dir="rtl" className="font-arabic-ui text-lg font-bold text-emerald-700 dark:text-emerald-400 text-right sm:text-left">
                    {pt.headingAr}
                  </h3>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {pt.headingMl}
                  </p>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {pt.explanationMl}
                </p>

                <div className="space-y-2 pt-1">
                  {pt.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-slate-900 px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p dir="rtl" className="font-arabic-ui text-base sm:text-lg font-bold text-slate-900 dark:text-white text-right">
                          {ex.ar}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {ex.ml}
                        </p>
                      </div>
                      <SpeakButton text={ex.ar} size="sm" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pb-safe flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            അടയ്ക്കുക
          </button>
          {pendingLesson && onStartPendingLesson && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartPendingLesson(pendingLesson);
              }}
              className="min-h-[46px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5 flex items-center gap-2 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>പാഠം തുടങ്ങാം</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 2. Grammar Cheat Sheet Content (Reusable as Tab OR Modal)
export const CheatSheetContent: React.FC = () => {
  return (
    <div className="space-y-6">
      {CHEAT_SHEET_SECTIONS.map((sec) => (
        <section
          key={sec.id}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
            <h3 dir="rtl" className="font-arabic-ui text-lg font-bold text-emerald-700 dark:text-emerald-400 text-right sm:text-left">
              {sec.titleAr}
            </h3>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
              {sec.titleMl}
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sec.rows.map((row, rIdx) => (
              <div
                key={rIdx}
                className="p-4 sm:px-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-3">
                  <p dir="rtl" className="font-arabic-ui text-lg font-bold text-slate-900 dark:text-white text-right md:text-left">
                    {row.col1Ar}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {row.noteMl}
                  </p>
                </div>
                <div className="md:col-span-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {row.col2Ml}
                </div>
                <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-2.5">
                  <p dir="rtl" className="font-arabic-ui text-base sm:text-lg font-bold text-emerald-800 dark:text-emerald-300 text-right">
                    {row.exampleAr}
                  </p>
                  <SpeakButton text={row.exampleAr} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export const CheatSheetModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden animate-pop"
      >
        <div className="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              വ്യാകരണ സഹായി (Quick Reference)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="അടയ്ക്കുക"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <CheatSheetContent />
        </div>
      </div>
    </div>
  );
};

// 3. Upcoming Bab Preview Modal
export const UpcomingPreviewModal: React.FC<{
  preview: UpcomingUnitPreview | null;
  onClose: () => void;
}> = ({ preview, onClose }) => {
  if (!preview) return null;

  const handleClose = () => {
    stopAllAudio();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 animate-pop"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
              <Lock className="h-3.5 w-3.5" />
              <span>യൂണിറ്റ് {preview.order} · ഉടൻ വരുന്നു</span>
            </div>
            <h3 dir="rtl" className="font-arabic text-2xl font-bold text-slate-900 dark:text-white mt-1 text-right sm:text-left">
              {preview.titleAr}
            </h3>
            <p className="text-base font-bold text-slate-700 dark:text-slate-300">
              {preview.titleMl}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="അടയ്ക്കുക"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {preview.descriptionMl}
        </p>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              പ്രാരംഭ ബൈത്ത് പ്രിവ്യൂ
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              പാരായണം ഉടൻ വരുന്നു
            </span>
          </div>
          <div dir="rtl" className="font-arabic text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-center space-y-1">
            <p>{preview.sampleBayt1}</p>
            <p>{preview.sampleBayt2}</p>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-200 dark:border-slate-700">
            {preview.sampleMeaningMl}
          </p>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="w-full min-h-[46px] rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
        >
          ശരി, മനസ്സിലായി
        </button>
      </div>
    </div>
  );
};

// 4. Clean Reset Confirmation Modal
export const ResetConfirmModal: React.FC<{
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ open, onCancel, onConfirm }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 animate-pop"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            എല്ലാ പഠന പുരോഗതിയും മായ്ക്കണോ?
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            നിങ്ങളുടെ XP, സ്ട്രീക്ക്, പൂർത്തിയാക്കിയ പാഠങ്ങൾ, തെറ്റുകളുടെ പട്ടിക എന്നിവ പൂർണ്ണമായും നീക്കം ചെയ്യപ്പെടും. ആവശ്യമെങ്കിൽ ഇതിനുമുമ്പ് ബാക്കപ്പ് (Export) എടുത്തു വെക്കുക.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            റദ്ദാക്കുക
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
          >
            അതെ, റീസെറ്റ് ചെയ്യുക
          </button>
        </div>
      </div>
    </div>
  );
};
