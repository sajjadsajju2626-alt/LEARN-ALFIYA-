import React, { useEffect, useId, useState } from 'react';
import { Gauge, Loader2, Repeat, Volume2 } from 'lucide-react';
import {
  AudioPlaybackState,
  getAudioPlaybackState,
  playBaytRecitation,
  speakArabicExample,
  stopAllAudio,
  subscribeAudioState,
  updateActiveBaytRepeat,
  updateActiveBaytSlow,
} from '../utils/audio';

export function useAudioPlaybackState(): AudioPlaybackState {
  const [state, setState] = useState<AudioPlaybackState>(() => getAudioPlaybackState());
  useEffect(() => subscribeAudioState(setState), []);
  return state;
}

export const SoundWaveBars: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-end gap-[2px] h-3.5 w-4 justify-center shrink-0 ${className}`}
  >
    <span
      className="sound-wave-bar w-[2.5px] h-full rounded-full bg-current"
      style={{ animationDelay: '0ms' }}
    />
    <span
      className="sound-wave-bar w-[2.5px] h-full rounded-full bg-current"
      style={{ animationDelay: '160ms' }}
    />
    <span
      className="sound-wave-bar w-[2.5px] h-full rounded-full bg-current"
      style={{ animationDelay: '320ms' }}
    />
  </span>
);

interface SpeakButtonProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
  playbackId?: string;
  forceReplay?: boolean;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  label,
  size = 'md',
  className = '',
  playbackId: customPlaybackId,
  forceReplay = false,
}) => {
  const instanceId = useId();
  const playbackId = customPlaybackId || `tts-${instanceId}`;
  const audioState = useAudioPlaybackState();
  const isThisLoading = audioState.status === 'loading' && audioState.activeId === playbackId;
  const isThisPlaying = audioState.status === 'playing' && audioState.activeId === playbackId;
  const isThisActive = isThisLoading || isThisPlaying;

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    void speakArabicExample(text, { id: playbackId, forceReplay });
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-pressed={isThisActive}
      aria-label={
        isThisLoading
          ? 'ലോഡ് ചെയ്യുന്നു'
          : isThisPlaying
          ? 'നിർത്തുക'
          : label
          ? `കേൾക്കുക: ${label}`
          : 'അറബി ഉച്ചാരണം കേൾക്കുക'
      }
      title={isThisPlaying ? 'നിർത്തുക' : 'അറബി ഉച്ചാരണം കേൾക്കുക'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 whitespace-nowrap shrink-0 cursor-pointer ${
        size === 'sm'
          ? 'min-h-[40px] min-w-[40px] px-2.5 py-1.5 text-xs'
          : 'min-h-[44px] min-w-[44px] px-3 py-2 text-sm'
      } ${
        isThisActive
          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
          : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-500 dark:hover:text-emerald-300'
      } ${className}`}
    >
      {isThisLoading ? (
        <Loader2 className={`${size === 'sm' ? 'h-4 w-4' : 'h-4.5 w-4.5'} animate-spin`} />
      ) : isThisPlaying ? (
        <SoundWaveBars />
      ) : (
        <Volume2 className={size === 'sm' ? 'h-4 w-4' : 'h-4.5 w-4.5'} />
      )}
      {label && <span className="font-medium">{isThisPlaying ? 'നിർത്തുക' : label}</span>}
    </button>
  );
};

interface BaytAudioControlsProps {
  playbackId: string;
  baytNumber?: number;
  hemistich1: string;
  hemistich2: string;
  audioStart?: number;
  audioEnd?: number;
  compact?: boolean;
}

export const BaytAudioControls: React.FC<BaytAudioControlsProps> = ({
  playbackId,
  baytNumber,
  hemistich1,
  audioStart,
  audioEnd,
  compact = false,
}) => {
  const [slow, setSlow] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const audioState = useAudioPlaybackState();

  const isThisActive = audioState.activeId === playbackId && audioState.status !== 'idle';
  const isLoading = audioState.activeId === playbackId && audioState.status === 'loading';
  const isPlaying = audioState.activeId === playbackId && audioState.status === 'playing';

  const handlePlayToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isThisActive) {
      stopAllAudio();
    } else {
      // Called synchronously inside click handler for mobile autoplay compliance
      playBaytRecitation({
        id: playbackId,
        baytNumber,
        hemistich1,
        audioStart,
        audioEnd,
        slow,
        repeat,
      });
    }
  };

  const handleSlowToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextSlow = !slow;
    setSlow(nextSlow);
    if (isThisActive) {
      updateActiveBaytSlow(playbackId, nextSlow);
    }
  };

  const handleRepeatToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextRepeat = !repeat;
    setRepeat(nextRepeat);
    if (isThisActive) {
      updateActiveBaytRepeat(playbackId, nextRepeat);
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 shrink-0">
      {/* Slow Speed Toggle (0.75x) */}
      <button
        type="button"
        onClick={handleSlowToggle}
        aria-pressed={slow}
        title="സാവധാനം പാരായണം (0.75x)"
        aria-label="സാവധാനം പാരായണം"
        className={`inline-flex items-center justify-center gap-1 rounded-xl border text-xs font-semibold transition-colors min-h-[40px] px-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
          slow
            ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-500/80 dark:bg-amber-950/60 dark:text-amber-300'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        <Gauge className="h-3.5 w-3.5 shrink-0" />
        {!compact && <span>സാവധാനം</span>}
      </button>

      {/* Repeat (تَكْرَار ⇄) Toggle */}
      <button
        type="button"
        onClick={handleRepeatToggle}
        aria-pressed={repeat}
        title="ആവർത്തിച്ച് കേൾക്കുക (تَكْرَار)"
        aria-label="ആവർത്തിച്ച് കേൾക്കുക (തക്റാർ)"
        className={`inline-flex items-center justify-center gap-1 rounded-xl border text-xs font-semibold transition-colors min-h-[40px] px-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
          repeat
            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        <Repeat className="h-3.5 w-3.5 shrink-0" />
        <span dir="rtl" className="font-arabic-ui text-xs leading-none">
          تَكْرَار
        </span>
      </button>

      {/* Primary Green "കേൾക്കുക" Button: Equalizer + يُتْلَى الآن (കേൾക്കുന്നു...) */}
      <button
        type="button"
        onClick={handlePlayToggle}
        aria-pressed={isThisActive}
        aria-label={
          isLoading
            ? 'ഓഡിയോ ലോഡ് ചെയ്യുന്നു'
            : isPlaying
            ? 'പാരായണം നിർത്തുക'
            : 'ബൈത്ത് പാരായണം കേൾക്കുക'
        }
        title={
          isLoading
            ? 'ഓഡിയോ ലോഡ് ചെയ്യുന്നു...'
            : isPlaying
            ? 'തൊട്ടാൽ നിർത്താം'
            : 'ബൈത്ത് പാരായണം കേൾക്കുക'
        }
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors min-h-[40px] px-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
          isPlaying
            ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
            : isLoading
            ? 'border-emerald-500 bg-emerald-600/90 text-white'
            : 'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
            <span>കേൾക്കുക</span>
          </>
        ) : isPlaying ? (
          <>
            <SoundWaveBars className="text-white" />
            <span dir="rtl" className="font-arabic-ui text-xs leading-none">
              يُتْلَى الآن
            </span>
            <span>(കേൾക്കുന്നു...)</span>
          </>
        ) : (
          <>
            <Volume2 className="h-4 w-4 shrink-0" />
            <span>കേൾക്കുക</span>
          </>
        )}
      </button>
    </div>
  );
};
