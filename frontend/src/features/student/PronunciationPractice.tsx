import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LEVEL_LABELS, WORD_BANK, WordEntry } from './pronunciationData';

interface PhonemeDiff {
  expected: string;
  actual: string | null;
  status: 'ok' | 'off' | 'missing' | 'uncertain';
}

interface AnalysisResult {
  status: 'ok' | 'retry_audio';
  word: string;
  target_phonemes: string;
  recognized_phonemes: string;
  score: number;
  grade_label: string;
  phoneme_diffs: PhonemeDiff[];
  primary_tip: string;
  encouraging_message: string;
}

interface WordsApiResponse {
  words: WordEntry[];
  today_count: number;
}

export default function PronunciationPractice() {
  const queryClient = useQueryClient();
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3 | 4>(1);
  const [starterOnly, setStarterOnly] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState<'normal' | 'slow' | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnalysisResult | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const { data: wordsData } = useQuery<WordsApiResponse>({
    queryKey: ['pronunciation-words', selectedLevel, starterOnly],
    queryFn: async () => {
      const res = await fetch(
        `/api/v1/student/pronunciation/words?level=${selectedLevel}&starter_only=${starterOnly}`,
        { credentials: 'include' }
      );
      if (!res.ok) throw new Error('Failed to load words');
      return res.json();
    },
  });

  const filteredWords = useMemo(() => {
    if (wordsData?.words?.length) return wordsData.words;
    return WORD_BANK.filter(
      (w) => w.level === selectedLevel && (!starterOnly || w.starter_set)
    );
  }, [wordsData, selectedLevel, starterOnly]);

  const currentWord = filteredWords[wordIndex % Math.max(1, filteredWords.length)] ?? WORD_BANK[0];
  const todayCount = wordsData?.today_count ?? 0;

  useEffect(() => {
    setWordIndex(0);
    setFeedback(null);
  }, [selectedLevel, starterOnly]);

  const speakWord = useCallback((rate: 1.0 | 0.7) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentWord.word);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase().includes('en-in')) ??
      voices.find((v) => v.lang.toLowerCase().includes('en-gb')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferred) utterance.voice = preferred;
    utterance.lang = preferred?.lang ?? 'en-IN';
    utterance.rate = rate;
    setIsSpeaking(rate === 1.0 ? 'normal' : 'slow');
    utterance.onend = () => setIsSpeaking(null);
    utterance.onerror = () => setIsSpeaking(null);
    window.speechSynthesis.speak(utterance);
  }, [currentWord.word]);

  const submitAudio = useCallback(async (blob: Blob) => {
    setIsAnalyzing(true);
    setMicError(null);
    try {
      const formData = new FormData();
      formData.append('audio', blob, 'attempt.webm');
      formData.append('word', currentWord.word);
      formData.append('leniency', 'indian_english');

      const res = await fetch('/api/v1/student/pronunciation/attempt', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Could not analyze speech');
      const result = (await res.json()) as AnalysisResult;
      setFeedback(result);
      queryClient.invalidateQueries({ queryKey: ['pronunciation-words'] });
    } catch {
      setMicError('We had trouble checking that recording. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentWord.word, queryClient]);

  const toggleRecording = useCallback(async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    setMicError(null);
    setFeedback(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
      });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        void submitAudio(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone permission is needed to practice speaking. Please allow mic access in your browser.');
    }
  }, [isRecording, submitAudio]);

  return (
    <section className="rounded-xl border border-mist-gray border-t-4 border-t-deep-blue bg-white p-5 sm:p-7 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-deep-blue">Speech practice aid</p>
          <h2 className="mt-1 font-display text-2xl text-ink">Pronunciation Practice</h2>
          <p className="text-xs text-graphite mt-0.5">
            Practice saying words aloud. Audio is never saved—only your progress count.
          </p>
        </div>
        <div className="rounded-full bg-accent-soft border border-sky-blue/30 px-3.5 py-1.5 text-xs font-semibold text-deep-blue">
          Today&apos;s practice: {todayCount} {todayCount === 1 ? 'word' : 'words'}
        </div>
      </div>

      {/* Level selector & Starter Set toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mist-gray pb-4">
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3, 4] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(lvl)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedLevel === lvl
                  ? 'bg-maroon text-white shadow-sm'
                  : 'bg-zebra-blue text-deep-blue hover:bg-accent-soft'
              }`}
            >
              {LEVEL_LABELS[lvl].title}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-graphite cursor-pointer">
          <input
            type="checkbox"
            checked={starterOnly}
            onChange={(e) => setStarterOnly(e.target.checked)}
            className="rounded border-mist-gray text-maroon focus:ring-maroon"
          />
          Starter Set (12 words)
        </label>
      </div>

      <p className="text-xs text-graphite">{LEVEL_LABELS[selectedLevel].subtitle}</p>

      {/* Word Card */}
      <div className="rounded-xl bg-zebra-blue border border-sky-blue/25 p-5 sm:p-6 text-center space-y-4">
        <div className="flex items-center justify-between text-xs text-graphite">
          <span className="rounded-full bg-white px-3 py-1 font-medium text-deep-blue border border-sky-blue/20">
            {currentWord.theme}
          </span>
          <span>
            Word {(wordIndex % filteredWords.length) + 1} of {filteredWords.length}
          </span>
        </div>

        <div>
          <p className="font-display text-4xl sm:text-5xl text-ink tracking-tight">{currentWord.word}</p>
          {currentWord.syllables.length > 1 && (
            <p className="mt-2 text-sm font-medium text-deep-blue">
              {currentWord.syllables.join(' · ')}
            </p>
          )}
        </div>

        {/* Audio playback & Mic controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => speakWord(1.0)}
            disabled={isSpeaking !== null}
            className="rounded-full bg-white border border-mist-gray px-4 py-2 text-sm font-medium text-ink hover:bg-accent-soft transition disabled:opacity-60"
          >
            {isSpeaking === 'normal' ? 'Speaking…' : 'Hear Word'}
          </button>
          <button
            type="button"
            onClick={() => speakWord(0.7)}
            disabled={isSpeaking !== null}
            className="rounded-full bg-white border border-mist-gray px-4 py-2 text-sm font-medium text-ink hover:bg-accent-soft transition disabled:opacity-60"
          >
            {isSpeaking === 'slow' ? 'Speaking slowly…' : 'Hear Slowly'}
          </button>
          <button
            type="button"
            onClick={() => void toggleRecording()}
            disabled={isAnalyzing}
            className={`rounded-full px-5 py-2 text-sm font-semibold text-white shadow-sm transition ${
              isRecording
                ? 'bg-brand-coral animate-pulse'
                : 'bg-maroon hover:bg-maroon-dark'
            } disabled:opacity-60`}
          >
            {isRecording ? 'Stop Recording' : isAnalyzing ? 'Checking…' : 'Tap to Speak'}
          </button>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => {
              setWordIndex((i) => (i - 1 + filteredWords.length) % filteredWords.length);
              setFeedback(null);
            }}
            className="text-xs font-semibold text-deep-blue hover:underline"
          >
            ← Previous word
          </button>
          <button
            type="button"
            onClick={() => {
              setWordIndex((i) => (i + 1) % filteredWords.length);
              setFeedback(null);
            }}
            className="text-xs font-semibold text-deep-blue hover:underline"
          >
            Next word →
          </button>
        </div>
      </div>

      {micError && (
        <p className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900" role="alert">
          {micError}
        </p>
      )}

      {/* Feedback Card */}
      {feedback && (
        <div className="rounded-xl border border-mist-gray bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-ink">{feedback.grade_label}</h3>
              <p className="text-sm text-graphite">{feedback.encouraging_message}</p>
            </div>
            {feedback.status === 'ok' && (
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-sm font-semibold text-emerald-800">
                {feedback.score}% match
              </span>
            )}
          </div>

          {feedback.phoneme_diffs.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {feedback.phoneme_diffs.map((diff, idx) => (
                <span
                  key={`${diff.expected}-${idx}`}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                    diff.status === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  /{diff.expected}/
                </span>
              ))}
            </div>
          )}

          <div className="rounded-lg bg-accent-soft/70 border border-sky-blue/20 px-4 py-3 text-sm text-ink">
            <span className="font-semibold text-deep-blue">Helpful tip: </span>
            {feedback.primary_tip}
          </div>
        </div>
      )}
    </section>
  );
}
