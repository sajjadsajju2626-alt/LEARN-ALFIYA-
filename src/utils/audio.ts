// ============================================================================
// HIDDEN YOUTUBE AUDIO-ONLY RECITATION ENGINE (Video ID: szWog7TRS54)
// Abdul Ghani Sadiq Al-Faqeeh's authentic poetic recitation of Alfiyyah Ibn Malik
// ============================================================================
export const YOUTUBE_VIDEO_ID = 'szWog7TRS54';

export interface BaytTimestamp {
  start: number;
  end: number;
}

// Exact verified timestamps (in seconds) from YouTube video szWog7TRS54 for Units 1–3
export const BAYT_TIMESTAMPS: Record<number, BaytTimestamp> = {
  // Unit 1: المقدمة والكلام وما يتألف منه
  1: { start: 44, end: 51 },  // قَالَ مُحَمَّدٌ هُوَ ابْنُ مَالِكِ...
  2: { start: 57, end: 64 },  // وَأَسْتَعِينُ اللَّهَ فِي أَلْفِيَّهْ...
  3: { start: 95, end: 102 }, // كَلامُنَا لَفْظٌ مُفِيدٌ كَاسْتَقِمْ...
  4: { start: 102, end: 109 }, // وَاحِدُهُ كَلِمَةٌ وَالْقَوْلُ عَمّ...
  5: { start: 109, end: 116 }, // بِالْجَرِّ وَالتَّنْوِينِ وَالنِّدَا وَأَلْ...
  6: { start: 116, end: 123 }, // بِتَا فَعَلْتَ وَأَتَتْ وَيَا افْعَلِي...
  7: { start: 123, end: 129 }, // سِوَاهُمَا الْحَرْفُ كَهَلْ وَفِي وَلَمْ...

  // Unit 2 & 3: المعرب والمبني (Bayts 8–22)
  8: { start: 150, end: 156 },  // وَالاسْمُ مِنْهُ مُعْرَبٌ وَمَبْنِي...
  9: { start: 156, end: 162 },  // كَالشَّبَهِ الْوَضْعِيِّ فِي اسْمَيْ جِئْتَنَا...
  10: { start: 162, end: 168 }, // وَكَالنِّيَابَةِ عَنِ الْفِعْلِ بِلا...
  11: { start: 168, end: 174 }, // وَكَافْتِقَارٍ أُصِّلا وَمُعْرَبُ...
  12: { start: 171, end: 178 }, // وَمُعْرَبُ الأَسْمَاءِ مَا قَدْ سَلِمَا...
  13: { start: 178, end: 185 }, // وَفِعْلُ أَمْرٍ وَمُضِيٍّ بُنِيَا...
  14: { start: 189, end: 196 }, // وَكُلُّ حَرْفٍ مُسْتَحِقٌّ لِلْبِنَا...
  15: { start: 204, end: 211 }, // وَالرَّفْعَ وَالنَّصْبَ اجْعَلَنْ إِعْرَابَا...
  16: { start: 211, end: 218 }, // وَالاسْمُ قَدْ خُصِّصَ بِالْجَرِّ كَمَا...
  17: { start: 218, end: 225 }, // فَارْفَعْ بِضَمٍّ وَانْصِبَنْ فَتْحًا وَجُرّ...
  18: { start: 232, end: 239 }, // وَارْفَعْ بِوَاوٍ وَانْصِبَنَّ بِالأَلِفْ...
  19: { start: 239, end: 246 }, // مِنْ ذَاكَ ذُو إِنْ صُحْبَةً أَبَانَا...
  20: { start: 246, end: 253 }, // أَبٌ أَخٌ حَمٌ كَذَاكَ وَهَنُ...
  21: { start: 253, end: 260 }, // وَفِي أَبٍ وَتَالِيَيْهِ يَنْدُرُ...
  22: { start: 260, end: 268 }, // وَشَرْطُ ذَا الإِعْرَابِ أَنْ يُضَفْنَ لا...

  // Unit 4: المثنى والجموع والممنوع من الصرف (Bayts 23–36)
  23: { start: 270, end: 277 }, // بِالأَلِفِ ارْفَعِ الْمُثَنَّى وَكِلا...
  24: { start: 277, end: 283 }, // كِلْتَا كَذَاكَ اثْنَانِ وَاثْنَتَانِ...
  25: { start: 283, end: 290 }, // وَتَخْلُفُ الْيَا فِي جَمِيعِهَا الأَلِفْ...
  27: { start: 290, end: 297 }, // وَارْفَعْ بِوَاوٍ وَبِيَا اجْرُرْ وَانْصِبِ...
  28: { start: 297, end: 304 }, // وَشِبْهِ ذَيْنِ وَبِهِ عِشْرُونَا...
  32: { start: 336, end: 343 }, // وَمَا بِتَا وَأَلِفٍ قَدْ جُمِعَا...
  35: { start: 350, end: 357 }, // وَجُرَّ بِالْفَتْحَةِ مَا لا يَنْصَرِفْ...

  // Unit 5: الأفعال الخمسة والمعتل (Bayts 37–51)
  37: { start: 357, end: 364 }, // وَاجْعَلْ لِنَحْوِ يَفْعَلانِ النُّونَا...
  38: { start: 364, end: 371 }, // وَحَذْفُهَا لِلْجَزْمِ وَالنَّصْبِ سِمَهْ...
  42: { start: 371, end: 379 }, // وَسَمِّ مُعْتَلًّا مِنَ الأَسْمَاءِ مَا...
  46: { start: 394, end: 401 }, // وَأَيُّ فِعْلٍ آخِرٌ مِنْهُ أَلِفْ...
  48: { start: 401, end: 408 }, // فَالأَلِفَ انْوِ فِيهِ غَيْرَ الْجَزْمِ...
  50: { start: 408, end: 416 }, // وَالرَّفْعَ فِيهِمَا انْوِ وَاحْذِفْ جَازِمَا...

  // Unit 6: النكرة والمعرفة والضمائر (Bayts 52–75)
  52: { start: 423, end: 430 }, // نَكِرَةٌ قَابِلُ أَلْ مُؤَثِّرَا...
  53: { start: 430, end: 437 }, // وَغَيْرُهُ مَعْرِفَةٌ كَهُمْ وَذِي...
  55: { start: 437, end: 444 }, // فَمَا لِذِي غَيْبَةٍ اوْ حُضُورِ...
  61: { start: 486, end: 493 }, // وَذُو ارْتِفَاعٍ وَانْفِصَالٍ أَنَا هُوْ...
  64: { start: 479, end: 486 }, // وَمِنْ ضَمِيرِ الرَّفْعِ مَا يَسْتَتِرُ...
  72: { start: 540, end: 547 }, // وَقَبْلَ يَا النَّفْسِ مَعَ الْفِعْلِ الْتُزِمْ...
};

// Verse-text resolver so every Bayt matches its exact verified clip even if numbering differs
const VERSE_TIMESTAMP_MATCHERS: ReadonlyArray<{ keyword: string; range: BaytTimestamp }> = [
  { keyword: 'ابن مالك', range: { start: 44, end: 51 } },
  { keyword: 'في الفيه', range: { start: 57, end: 64 } },
  { keyword: 'لفظ مفيد', range: { start: 95, end: 102 } },
  { keyword: 'واحده كلمه', range: { start: 102, end: 109 } },
  { keyword: 'بالجر والتنوين', range: { start: 109, end: 116 } },
  { keyword: 'بتا فعلت', range: { start: 116, end: 123 } },
  { keyword: 'سواهما الحرف', range: { start: 123, end: 129 } },
  { keyword: 'معرب ومبني', range: { start: 150, end: 156 } },
  { keyword: 'الشبه الوضعي', range: { start: 156, end: 162 } },
  { keyword: 'وكالنيابه عن الفعل', range: { start: 162, end: 168 } },
  { keyword: 'ومعرب الاسماء', range: { start: 171, end: 178 } },
  { keyword: 'وفعل امر ومضي', range: { start: 178, end: 185 } },
  { keyword: 'من نون توكيد', range: { start: 184, end: 190 } },
  { keyword: 'وكل حرف مستحق', range: { start: 189, end: 196 } },
  { keyword: 'والرفع والنصب اجعلن', range: { start: 204, end: 211 } },
  { keyword: 'قد خصص بالجر', range: { start: 211, end: 218 } },
  { keyword: 'فارفع بضم', range: { start: 218, end: 225 } },
  { keyword: 'وارفع بواو وانصبن', range: { start: 232, end: 239 } },
  { keyword: 'من ذاك ذو', range: { start: 239, end: 246 } },
  { keyword: 'اب اخ حم', range: { start: 246, end: 253 } },
  { keyword: 'وفي اب وتالييه', range: { start: 253, end: 260 } },
  { keyword: 'وشرط ذا الاعراب', range: { start: 260, end: 268 } },
  // Unit 4
  { keyword: 'بالالف ارفع المثني', range: { start: 270, end: 277 } },
  { keyword: 'كلتا كذاك اثنان', range: { start: 277, end: 283 } },
  { keyword: 'وتخلف اليا في جميعها', range: { start: 283, end: 290 } },
  { keyword: 'وارفع بواو وبيا اجرر', range: { start: 290, end: 297 } },
  { keyword: 'وشبه ذين وبه عشرونا', range: { start: 297, end: 304 } },
  { keyword: 'وما بتا والف قد جمعا', range: { start: 336, end: 343 } },
  { keyword: 'وجر بالفتحه ما لا ينصرف', range: { start: 350, end: 357 } },
  // Unit 5
  { keyword: 'واجعل لنحو يفعلان النونا', range: { start: 357, end: 364 } },
  { keyword: 'وحذفها للجزم والنصب سمه', range: { start: 364, end: 371 } },
  { keyword: 'وسم معتلا من الاسماء', range: { start: 371, end: 379 } },
  { keyword: 'واي فعل اخر منه الف', range: { start: 394, end: 401 } },
  { keyword: 'فالالف انو فيه غير الجزم', range: { start: 401, end: 408 } },
  { keyword: 'والرفع فيهما انو واحذف', range: { start: 408, end: 416 } },
  // Unit 6
  { keyword: 'نكره قابل ال مؤثرا', range: { start: 423, end: 430 } },
  { keyword: 'وغيره معرفه كهم وذي', range: { start: 430, end: 437 } },
  { keyword: 'فما لذي غيبه او حضور', range: { start: 437, end: 444 } },
  { keyword: 'وذو ارتفاع وانفصال انا', range: { start: 486, end: 493 } },
  { keyword: 'ومن ضمير الرفع ما يستتر', range: { start: 479, end: 486 } },
  { keyword: 'وقبل يا النفس مع الفعل', range: { start: 540, end: 547 } },
];

export function stripArabicTashkeel(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase();
}

export function resolveBaytTimestamp(
  baytNumber?: number,
  hemistich1?: string,
  explicitStart?: number,
  explicitEnd?: number
): BaytTimestamp | null {
  if (typeof explicitStart === 'number' && typeof explicitEnd === 'number') {
    return { start: explicitStart, end: explicitEnd };
  }
  if (hemistich1) {
    const clean = stripArabicTashkeel(hemistich1);
    for (const entry of VERSE_TIMESTAMP_MATCHERS) {
      if (clean.includes(entry.keyword)) {
        return entry.range;
      }
    }
  }
  if (typeof baytNumber === 'number' && BAYT_TIMESTAMPS[baytNumber]) {
    return BAYT_TIMESTAMPS[baytNumber];
  }
  return null;
}

// ============================================================================
// WEB AUDIO API SOUND EFFECTS (UI Chimes & Fanfare)
// ============================================================================
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
  endFreq?: number
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTapSound(enabled = true) {
  if (!enabled) return;
  playTone(540, 0.06, 'sine', 0.08, 0, 620);
}

export function playCorrectSound(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0.14, 'sine', 0.14, 0);
  playTone(659.25, 0.14, 'sine', 0.14, 0.09);
  playTone(783.99, 0.24, 'triangle', 0.15, 0.18);
}

export function playWrongSound(enabled = true) {
  if (!enabled) return;
  playTone(210, 0.16, 'triangle', 0.16, 0, 145);
  playTone(150, 0.2, 'sine', 0.12, 0.11, 110);
}

export function playMatchSound(enabled = true) {
  if (!enabled) return;
  playTone(587.33, 0.12, 'sine', 0.12, 0);
  playTone(880, 0.18, 'sine', 0.13, 0.07);
}

export function playFanfareSound(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 0.5 : 0.18, 'triangle', 0.14, idx * 0.1);
  });
  playTone(523.25, 0.55, 'sine', 0.08, 0.3);
  playTone(783.99, 0.55, 'sine', 0.08, 0.3);
}

// ============================================================================
// YOUTUBE IFRAME API TYPINGS & HIDDEN 1x1PX AUDIO-ONLY PLAYER
// ============================================================================
interface YTPlayer {
  seekTo(seconds: number, allowSeekAhead?: boolean): void;
  playVideo(): void;
  pauseVideo(): void;
  unMute(): void;
  setVolume(volume: number): void;
  setPlaybackRate(rate: number): void;
  getCurrentTime(): number;
  getPlayerState(): number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      width?: number | string;
      height?: number | string;
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayer;
  PlayerState?: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface AudioPlaybackState {
  activeId: string | null;
  status: 'idle' | 'loading' | 'playing';
  isPlaying: boolean;
  source: 'youtube' | 'online-example' | null;
  activeHemistich: 1 | 2 | null;
}

type AudioStateListener = (state: AudioPlaybackState) => void;

const listeners = new Set<AudioStateListener>();
let currentState: AudioPlaybackState = {
  activeId: null,
  status: 'idle',
  isPlaying: false,
  source: null,
  activeHemistich: null,
};

interface ActiveYouTubeClip {
  id: string;
  start: number;
  end: number;
  slow: boolean;
  repeat: boolean;
  seekGraceUntil: number;
  hasEnteredRange: boolean;
}

let ytPlayer: YTPlayer | null = null;
let ytReady = false;
let ytInitRequested = false;
let activeClip: ActiveYouTubeClip | null = null;
let pendingClip: ActiveYouTubeClip | null = null;
let monitorTimer: ReturnType<typeof setInterval> | null = null;

// Separate state strictly for non-Bayt grammar examples & vocabulary (Hamdan Neural + fallback)
const EDGE_TTS_TRUSTED_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const EDGE_TTS_SEC_MS_GEC_VERSION = '1-130.0.2849.68';
const HAMDAN_VOICE_NAME = 'ar-AE-HamdanNeural';
const EDGE_TTS_TIMEOUT_MS = 1600;
const EDGE_TTS_BACKOFF_MS = 60_000;

let exampleSeq = 0;
let activeExampleAudio: HTMLAudioElement | null = null;
let activeExampleSocket: WebSocket | null = null;
let edgeTtsBackoffUntil = 0;
const exampleAudioBlobCache = new Map<string, string>(); // cleanedText -> blob ObjectURL
const inFlightSyntheses = new Map<string, Promise<string | null>>(); // cleanedText -> shared synthesis promise

function setPlaybackState(next: AudioPlaybackState) {
  currentState = next;
  listeners.forEach((fn) => fn(currentState));
}

export function getAudioPlaybackState(): AudioPlaybackState {
  return currentState;
}

export function subscribeAudioState(listener: AudioStateListener): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

function clearMonitorInterval() {
  if (monitorTimer !== null) {
    clearInterval(monitorTimer);
    monitorTimer = null;
  }
}

function cleanupExampleAudio() {
  exampleSeq += 1;

  if (activeExampleSocket) {
    try {
      activeExampleSocket.onopen = null;
      activeExampleSocket.onmessage = null;
      activeExampleSocket.onerror = null;
      activeExampleSocket.onclose = null;
      if (
        activeExampleSocket.readyState === WebSocket.OPEN ||
        activeExampleSocket.readyState === WebSocket.CONNECTING
      ) {
        activeExampleSocket.close();
      }
    } catch {
      // Ignore socket cleanup errors
    }
    activeExampleSocket = null;
  }

  if (activeExampleAudio) {
    try {
      activeExampleAudio.onplaying = null;
      activeExampleAudio.onended = null;
      activeExampleAudio.onerror = null;
      activeExampleAudio.pause();
      activeExampleAudio.currentTime = 0;
      activeExampleAudio.removeAttribute('src');
      activeExampleAudio.load();
    } catch {
      // Ignore cleanup errors
    }
    activeExampleAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }
}

export function stopAllAudio(): void {
  clearMonitorInterval();
  activeClip = null;
  pendingClip = null;
  cleanupExampleAudio();

  if (ytPlayer && ytReady) {
    try {
      ytPlayer.pauseVideo();
    } catch {
      // Ignore pause errors
    }
  }

  if (currentState.status !== 'idle' || currentState.activeId !== null) {
    setPlaybackState({
      activeId: null,
      status: 'idle',
      isPlaying: false,
      source: null,
      activeHemistich: null,
    });
  }
}

function startClipMonitoring() {
  clearMonitorInterval();

  // Monitor YouTube playback time every 100ms
  monitorTimer = setInterval(() => {
    if (!activeClip || !ytPlayer || !ytReady) {
      clearMonitorInterval();
      return;
    }

    let currentTime = 0;
    let playerState = -1;
    try {
      currentTime = ytPlayer.getCurrentTime();
      playerState = ytPlayer.getPlayerState();
    } catch {
      return;
    }

    // State 1 = PLAYING
    if (playerState === 1) {
      // Track once playback has genuinely moved into the clip window
      if (currentTime >= activeClip.start - 1.5 && currentTime < activeClip.end) {
        activeClip.hasEnteredRange = true;
      }

      const midpoint = activeClip.start + (activeClip.end - activeClip.start) * 0.5;
      const half: 1 | 2 = currentTime < midpoint ? 1 : 2;

      if (
        currentState.activeId !== activeClip.id ||
        currentState.status !== 'playing' ||
        currentState.activeHemistich !== half
      ) {
        setPlaybackState({
          activeId: activeClip.id,
          status: 'playing',
          isPlaying: true,
          source: 'youtube',
          activeHemistich: half,
        });
      }

      const pastGrace = Date.now() >= activeClip.seekGraceUntil;
      if (currentTime >= activeClip.end && (activeClip.hasEnteredRange || pastGrace)) {
        if (activeClip.repeat) {
          // Loop this exact Bayt's human recitation clip smoothly
          activeClip.hasEnteredRange = false;
          activeClip.seekGraceUntil = Date.now() + 900;
          try {
            ytPlayer.seekTo(activeClip.start, true);
            ytPlayer.playVideo();
          } catch {
            stopAllAudio();
          }
        } else {
          // Automatically pause when player.getCurrentTime() >= bayt.end
          const finishedId = activeClip.id;
          clearMonitorInterval();
          activeClip = null;
          try {
            ytPlayer.pauseVideo();
          } catch {
            // Ignore pause errors
          }
          if (currentState.activeId === finishedId) {
            setPlaybackState({
              activeId: null,
              status: 'idle',
              isPlaying: false,
              source: null,
              activeHemistich: null,
            });
          }
        }
      }
    }
  }, 100);
}

function executeClipOnReadyPlayer(clip: ActiveYouTubeClip) {
  if (!ytPlayer || !ytReady) return;
  activeClip = clip;
  pendingClip = null;

  setPlaybackState({
    activeId: clip.id,
    status: 'loading',
    isPlaying: false,
    source: 'youtube',
    activeHemistich: 1,
  });

  try {
    // Directly unmute, set full volume, set speed, seek, and play inside user gesture stack
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    ytPlayer.setPlaybackRate(clip.slow ? 0.75 : 1);
    ytPlayer.seekTo(clip.start, true);
    ytPlayer.playVideo();
  } catch {
    stopAllAudio();
    return;
  }

  startClipMonitoring();
}

function createHiddenYouTubePlayer() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!window.YT || !window.YT.Player || ytPlayer) return;

  let host = document.getElementById('alfiyyah-yt-audio-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'alfiyyah-yt-audio-host';
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText =
      'position:fixed;bottom:0;right:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden;z-index:-1;';
    const inner = document.createElement('div');
    inner.id = 'alfiyyah-yt-audio-player';
    host.appendChild(inner);
    document.body.appendChild(host);
  }

  const playerVars: Record<string, number | string> = {
    playsinline: 1,
    autoplay: 0,
    controls: 0,
    disablekb: 1,
    fs: 0,
    rel: 0,
    modestbranding: 1,
    iv_load_policy: 3,
    enablejsapi: 1,
  };

  if (window.location && window.location.origin && window.location.origin !== 'null') {
    playerVars.origin = window.location.origin;
  }

  ytPlayer = new window.YT.Player('alfiyyah-yt-audio-player', {
    width: 1,
    height: 1,
    videoId: YOUTUBE_VIDEO_ID,
    playerVars,
    events: {
      onReady: (event) => {
        ytPlayer = event.target;
        ytReady = true;
        try {
          ytPlayer.unMute();
          ytPlayer.setVolume(100);
        } catch {
          // Ignore pre-gesture unmute restriction; unMute is also called on tap
        }
        if (pendingClip) {
          const toPlay = pendingClip;
          pendingClip = null;
          executeClipOnReadyPlayer(toPlay);
        }
      },
      onStateChange: (event) => {
        const state = event.data;
        if (!activeClip) return;

        if (state === 1) {
          // PLAYING
          setPlaybackState({
            activeId: activeClip.id,
            status: 'playing',
            isPlaying: true,
            source: 'youtube',
            activeHemistich: currentState.activeHemistich ?? 1,
          });
        } else if (state === 3 && currentState.status !== 'playing') {
          // BUFFERING
          setPlaybackState({
            activeId: activeClip.id,
            status: 'loading',
            isPlaying: false,
            source: 'youtube',
            activeHemistich: 1,
          });
        } else if (state === 0) {
          // ENDED
          if (activeClip.repeat && ytPlayer) {
            activeClip.hasEnteredRange = false;
            activeClip.seekGraceUntil = Date.now() + 900;
            ytPlayer.seekTo(activeClip.start, true);
            ytPlayer.playVideo();
          } else {
            stopAllAudio();
          }
        }
      },
      onError: () => {
        stopAllAudio();
      },
    },
  });
}

/**
 * Loads https://www.youtube.com/iframe_api and mounts the hidden 1x1px YouTube audio player.
 * Safe to call multiple times; call on app mount so first tap plays instantly.
 */
export function initYouTubeReciter(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (ytPlayer) return;

  if (window.YT && window.YT.Player) {
    createHiddenYouTubePlayer();
    return;
  }

  if (ytInitRequested) return;
  ytInitRequested = true;

  const prevCallback = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    if (typeof prevCallback === 'function') prevCallback();
    createHiddenYouTubePlayer();
  };

  if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  }
}

export interface PlayBaytOptions {
  id: string;
  baytNumber?: number;
  hemistich1?: string;
  audioStart?: number;
  audioEnd?: number;
  slow?: boolean;
  repeat?: boolean;
}

/**
 * Synchronously triggers real human recitation from YouTube video szWog7TRS54
 * directly inside the user click handler for instant Android/iOS playback.
 * Never uses window.speechSynthesis or any robotic synthetic voice.
 */
export function playBaytRecitation(options: PlayBaytOptions): void {
  const { id, baytNumber, hemistich1, audioStart, audioEnd, slow = false, repeat = false } = options;

  // Clicking the active Bayt button again pauses/stops playback
  if (currentState.status !== 'idle' && currentState.activeId === id) {
    stopAllAudio();
    return;
  }

  const range = resolveBaytTimestamp(baytNumber, hemistich1, audioStart, audioEnd);
  if (!range) return;

  // Stop any active example voice or previous clip cleanly
  clearMonitorInterval();
  cleanupExampleAudio();
  activeClip = null;
  pendingClip = null;

  const clip: ActiveYouTubeClip = {
    id,
    start: range.start,
    end: range.end,
    slow,
    repeat,
    seekGraceUntil: Date.now() + 900,
    hasEnteredRange: false,
  };

  if (ytPlayer && ytReady) {
    // Execute synchronously inside click event stack for mobile autoplay compliance
    executeClipOnReadyPlayer(clip);
  } else {
    // Queue clip and ensure YouTube IFrame API is initializing
    pendingClip = clip;
    setPlaybackState({
      activeId: clip.id,
      status: 'loading',
      isPlaying: false,
      source: 'youtube',
      activeHemistich: 1,
    });
    initYouTubeReciter();
  }
}

/**
 * Updates Repeat (تَكْرَار) flag live on the currently playing Bayt without interrupting playback.
 */
export function updateActiveBaytRepeat(playbackId: string, repeat: boolean): void {
  if (activeClip && activeClip.id === playbackId) {
    activeClip.repeat = repeat;
  }
  if (pendingClip && pendingClip.id === playbackId) {
    pendingClip.repeat = repeat;
  }
}

/**
 * Updates Slow speed (0.75x vs 1x) live on the currently playing Bayt without interrupting playback.
 */
export function updateActiveBaytSlow(playbackId: string, slow: boolean): void {
  if (activeClip && activeClip.id === playbackId) {
    activeClip.slow = slow;
    if (ytPlayer && ytReady) {
      try {
        ytPlayer.setPlaybackRate(slow ? 0.75 : 1);
      } catch {
        // Ignore rate error
      }
    }
  }
  if (pendingClip && pendingClip.id === playbackId) {
    pendingClip.slow = slow;
  }
}

// ============================================================================
// HAMDAN (ar-AE-HamdanNeural) NEURAL ARABIC VOICE FOR EXAMPLES & VOCABULARY
// Uses Edge TTS WebSocket + in-memory Blob cache + background prewarming,
// with zero-latency fallback to best local Hamdan / ar-AE / ar-SA voice.
// ============================================================================
export function cleanArabicExampleForSpeech(text: string): string {
  return text
    .replace(/\s*[≠/·*|—–]\s*/g, '، ')
    .replace(/\s*\+\s*/g, '، ')
    .replace(/\s*→\s*/g, '، ')
    .replace(/[()[\]]/g, ' ')
    .replace(/(?:،\s*){2,}/g, '، ')
    .replace(/^[،\s]+|[،\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateRequestId(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function generateSecMsGec(): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return '';
  try {
    // Windows FileTime epoch offset (seconds between 1601-01-01 and 1970-01-01)
    let ticks = Math.floor(Date.now() / 1000) + 11644473600;
    ticks -= ticks % 300;
    const ticks100ns = ticks * 10_000_000;
    const raw = `${ticks100ns}${EDGE_TTS_TRUSTED_TOKEN}`;
    const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(hashBuffer), (b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  } catch {
    return '';
  }
}

function isEdgeTtsAvailable(): boolean {
  if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  if (Date.now() < edgeTtsBackoffUntil) return false;
  return true;
}

function synthesizeHamdanNeuralBlob(
  cleanedText: string,
  trackAsActive: boolean
): Promise<string | null> {
  const cached = exampleAudioBlobCache.get(cleanedText);
  if (cached) return Promise.resolve(cached);

  const existing = inFlightSyntheses.get(cleanedText);
  if (existing) return existing;

  if (!isEdgeTtsAvailable()) return Promise.resolve(null);

  const promise = (async (): Promise<string | null> => {
    const secMsGec = await generateSecMsGec();
    const connId = generateRequestId();
    const gecParams = secMsGec
      ? `&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${EDGE_TTS_SEC_MS_GEC_VERSION}`
      : '';
    const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${EDGE_TTS_TRUSTED_TOKEN}&ConnectionId=${connId}${gecParams}`;

    return new Promise((resolve) => {
      let settled = false;
      let didOpen = false;
      const audioChunks: Uint8Array[] = [];
      let timer: ReturnType<typeof setTimeout> | null = null;

      const finish = (blobUrl: string | null, markUnavailable = false) => {
        if (settled) return;
        settled = true;
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        if (markUnavailable) {
          edgeTtsBackoffUntil = Date.now() + EDGE_TTS_BACKOFF_MS;
        }
        if (blobUrl) {
          exampleAudioBlobCache.set(cleanedText, blobUrl);
        }
        if (trackAsActive && activeExampleSocket === ws) {
          activeExampleSocket = null;
        }
        try {
          ws.onopen = null;
          ws.onmessage = null;
          ws.onerror = null;
          ws.onclose = null;
          if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
            ws.close();
          }
        } catch {
          // Ignore close errors
        }
        resolve(blobUrl);
      };

      let ws: WebSocket;
      try {
        ws = new WebSocket(wsUrl);
        ws.binaryType = 'arraybuffer';
        if (trackAsActive) {
          activeExampleSocket = ws;
        }
      } catch {
        edgeTtsBackoffUntil = Date.now() + EDGE_TTS_BACKOFF_MS;
        resolve(null);
        return;
      }

      timer = setTimeout(() => {
        finish(null, !didOpen);
      }, EDGE_TTS_TIMEOUT_MS);

      ws.onopen = () => {
        didOpen = true;
        const timestamp = new Date().toUTCString();
        const configMsg =
          `X-Timestamp:${timestamp}\r\n` +
          `Content-Type:application/json; charset=utf-8\r\n` +
          `Path:speech.config\r\n\r\n` +
          JSON.stringify({
            context: {
              synthesis: {
                audio: {
                  metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'false' },
                  outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
                },
              },
            },
          });

        const ssmlBody =
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-AE'>` +
          `<voice name='${HAMDAN_VOICE_NAME}'>` +
          `<prosody rate='-5%' pitch='+0Hz' volume='+0%'>${escapeXml(cleanedText)}</prosody>` +
          `</voice></speak>`;

        const ssmlMsg =
          `X-RequestId:${generateRequestId()}\r\n` +
          `Content-Type:application/ssml+xml\r\n` +
          `X-Timestamp:${timestamp}\r\n` +
          `Path:ssml\r\n\r\n` +
          ssmlBody;

        try {
          ws.send(configMsg);
          ws.send(ssmlMsg);
        } catch {
          finish(null, true);
        }
      };

      ws.onmessage = (event) => {
        if (typeof event.data === 'string') {
          if (event.data.includes('Path:turn.end')) {
            if (audioChunks.length > 0) {
              const totalLen = audioChunks.reduce((sum, c) => sum + c.byteLength, 0);
              const combined = new Uint8Array(totalLen);
              let offset = 0;
              for (const c of audioChunks) {
                combined.set(c, offset);
                offset += c.byteLength;
              }
              const blob = new Blob([combined], { type: 'audio/mpeg' });
              const url = URL.createObjectURL(blob);
              finish(url, false);
            } else {
              finish(null, false);
            }
          }
          return;
        }

        if (event.data instanceof ArrayBuffer) {
          const view = new DataView(event.data);
          if (event.data.byteLength < 2) return;
          const headerLen = view.getUint16(0, false);
          const audioOffset = 2 + headerLen;
          if (audioOffset >= event.data.byteLength) return;

          const headerText = new TextDecoder().decode(new Uint8Array(event.data, 2, headerLen));
          if (headerText.includes('Path:audio')) {
            audioChunks.push(new Uint8Array(event.data, audioOffset));
          }
        }
      };

      ws.onerror = () => finish(null, !didOpen);
      ws.onclose = () => finish(null, !didOpen);
    });
  })();

  inFlightSyntheses.set(cleanedText, promise);
  promise.finally(() => {
    inFlightSyntheses.delete(cleanedText);
  });
  return promise;
}

/**
 * Quietly prewarms Hamdan (ar-AE-HamdanNeural) audio blobs for visible quiz options,
 * Word Bank chips, and Pair Match tiles so tapping them plays with 0ms latency.
 */
export function prefetchArabicExamples(texts: string[]): void {
  if (!isEdgeTtsAvailable() || texts.length === 0) return;

  const uniqueCleaned = Array.from(
    new Set(texts.map(cleanArabicExampleForSpeech).filter(Boolean))
  ).filter((t) => !exampleAudioBlobCache.has(t) && !inFlightSyntheses.has(t));

  if (uniqueCleaned.length === 0) return;

  // Serialize gently in pairs so Edge TTS isn't flooded; stop immediately if blocked
  void (async () => {
    for (let i = 0; i < uniqueCleaned.length; i += 2) {
      if (!isEdgeTtsAvailable()) break;
      const batch = uniqueCleaned.slice(i, i + 2);
      await Promise.all(batch.map((t) => synthesizeHamdanNeuralBlob(t, false)));
    }
  })();
}

function selectBestLocalArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const matchers: Array<(v: SpeechSynthesisVoice) => boolean> = [
    (v) => /hamdan/i.test(v.name),
    (v) => v.lang.toLowerCase() === 'ar-ae',
    (v) => v.lang.toLowerCase() === 'ar-sa',
    (v) => /maged|tarik|google/i.test(v.name) && v.lang.toLowerCase().startsWith('ar'),
    (v) => v.lang.toLowerCase().startsWith('ar'),
  ];

  for (const match of matchers) {
    const found = voices.find(match);
    if (found) return found;
  }
  return null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  // Pre-warm browser voice list so local fallback has zero lookup latency
  try {
    window.speechSynthesis.getVoices();
  } catch {
    // Ignore
  }
  window.speechSynthesis.onvoiceschanged = () => {
    selectBestLocalArabicVoice();
  };
}

function playBlobUrl(
  blobUrl: string,
  playbackId: string,
  seq: number,
  onStart?: () => void
): Promise<boolean> {
  return new Promise((resolve) => {
    if (seq !== exampleSeq) {
      resolve(false);
      return;
    }

    const audio = new Audio();
    audio.preload = 'auto';
    activeExampleAudio = audio;

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      audio.onplaying = null;
      audio.onended = null;
      audio.onerror = null;
      resolve(ok);
    };

    audio.onplaying = () => {
      if (seq !== exampleSeq) {
        finish(false);
        return;
      }
      onStart?.();
      setPlaybackState({
        activeId: playbackId,
        status: 'playing',
        isPlaying: true,
        source: 'online-example',
        activeHemistich: null,
      });
    };

    audio.onended = () => finish(seq === exampleSeq);
    audio.onerror = () => finish(false);

    audio.src = blobUrl;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => finish(false));
    }
  });
}

function speakWithLocalFallback(
  text: string,
  playbackId: string,
  seq: number,
  onStart?: () => void
): Promise<boolean> {
  return new Promise((resolve) => {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      seq !== exampleSeq
    ) {
      resolve(false);
      return;
    }

    try {
      // Cancel any queued speech immediately before starting the new utterance
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const voice = selectBestLocalArabicVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'ar-AE';
      } else {
        utterance.lang = 'ar-AE';
      }
      utterance.rate = 0.92;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        if (seq !== exampleSeq) return;
        onStart?.();
        setPlaybackState({
          activeId: playbackId,
          status: 'playing',
          isPlaying: true,
          source: 'online-example',
          activeHemistich: null,
        });
      };

      utterance.onend = () => resolve(seq === exampleSeq);
      utterance.onerror = () => resolve(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      resolve(false);
    }
  });
}

export interface SpeakExampleOptions {
  id?: string;
  rate?: number;
  forceReplay?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

/**
 * Speaks Arabic grammar examples, quiz choices, Word Bank chips, and Pair Match tiles
 * using Microsoft Edge Neural voice Hamdan (ar-AE-HamdanNeural, rate -5%) with
 * in-memory Blob caching and zero-latency fallback to local Hamdan / ar-AE / ar-SA voice.
 * Immediately cancels any queued utterance or YouTube Bayt playback inside the tap handler.
 */
export async function speakArabicExample(
  text: string,
  options?: SpeakExampleOptions
): Promise<boolean> {
  const playbackId = options?.id || `example:${text}`;

  if (
    !options?.forceReplay &&
    currentState.status !== 'idle' &&
    currentState.activeId === playbackId
  ) {
    stopAllAudio();
    options?.onEnd?.();
    return false;
  }

  // Zero-latency cancel right inside the tap/click handler so rapid tapping never queues
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }

  // Stop any YouTube Bayt recitation or previous example audio immediately
  stopAllAudio();
  const seq = exampleSeq;

  const cleaned = cleanArabicExampleForSpeech(text);
  if (!cleaned) {
    options?.onEnd?.();
    return false;
  }

  // 1. Instant 0ms playback from in-memory session Blob cache (synchronous before await)
  const cachedBlobUrl = exampleAudioBlobCache.get(cleaned);
  if (cachedBlobUrl) {
    setPlaybackState({
      activeId: playbackId,
      status: 'playing',
      isPlaying: true,
      source: 'online-example',
      activeHemistich: null,
    });
    const ok = await playBlobUrl(cachedBlobUrl, playbackId, seq, options?.onStart);
    if (seq === exampleSeq) stopAllAudio();
    options?.onEnd?.();
    return ok;
  }

  // 2. If Edge TTS is offline or temporarily blocked, speak synchronously via local voice
  if (!isEdgeTtsAvailable()) {
    setPlaybackState({
      activeId: playbackId,
      status: 'playing',
      isPlaying: true,
      source: 'online-example',
      activeHemistich: null,
    });
    const fallbackOk = await speakWithLocalFallback(cleaned, playbackId, seq, options?.onStart);
    if (seq === exampleSeq) stopAllAudio();
    options?.onEnd?.();
    return fallbackOk;
  }

  // 3. Stream ar-AE-HamdanNeural via Microsoft Edge TTS WebSocket
  setPlaybackState({
    activeId: playbackId,
    status: 'loading',
    isPlaying: false,
    source: 'online-example',
    activeHemistich: null,
  });

  const generatedBlobUrl = await synthesizeHamdanNeuralBlob(cleaned, seq === exampleSeq);
  if (seq !== exampleSeq) {
    options?.onEnd?.();
    return false;
  }

  if (generatedBlobUrl) {
    const played = await playBlobUrl(generatedBlobUrl, playbackId, seq, options?.onStart);
    if (played) {
      if (seq === exampleSeq) stopAllAudio();
      options?.onEnd?.();
      return true;
    }
  }

  if (seq !== exampleSeq) {
    options?.onEnd?.();
    return false;
  }

  // 4. Seamless offline / blocked fallback to best local Hamdan / ar-AE / ar-SA voice
  const fallbackOk = await speakWithLocalFallback(cleaned, playbackId, seq, options?.onStart);
  if (seq === exampleSeq) stopAllAudio();
  options?.onEnd?.();
  return fallbackOk;
}

// Export alias so existing callers seamlessly use Hamdan Neural example player
export const speakArabic = speakArabicExample;

