import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, AudioLines, Check, CircleHelp, Headphones, Mic, Square, Volume2, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/ui';
import { LEVEL_LABELS, WORD_BANK, type WordEntry } from './pronunciationData';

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
interface WordsApiResponse { words: WordEntry[]; today_count: number }
const levels = [1, 2, 3, 4] as const;
type Level = typeof levels[number];
type Phase = 'idle' | 'requesting' | 'recording' | 'checking';
const MAX_RECORDING_MS = 15000;
const phonemeLabels = { ok: 'Matched', off: 'Try again', missing: 'Not detected', uncertain: 'Uncertain' } as const;

export default function PronunciationPractice() {
  const queryClient = useQueryClient();
  const [level, setLevel] = useState<Level>(1);
  const [starterOnly, setStarterOnly] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [speaking, setSpeaking] = useState<'normal' | 'slow' | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnalysisResult | null>(null);
  const active = useRef(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abort = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const speechGeneration = useRef(0);

  const { data, isError } = useQuery<WordsApiResponse>({
    queryKey: ['pronunciation-words', level, starterOnly],
    queryFn: async ({signal}) => {
      const response = await fetch(`/api/v1/student/pronunciation/words?level=${level}&starter_only=${starterOnly}`, { credentials:'include', cache:'no-store', signal });
      if (!response.ok) throw new Error('Unable to load practice words');
      return response.json();
    },
  });
  const words = useMemo(() => data?.words?.length ? data.words : WORD_BANK.filter(w=>w.level===level&&(!starterOnly||w.starter_set)), [data,level,starterOnly]);
  const index = wordIndex % Math.max(words.length,1);
  const word = words[index] ?? WORD_BANK[0];
  const locked = phase !== 'idle' || speaking !== null;

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false; busy.current = false;
      speechGeneration.current++;
      if(timer.current) clearTimeout(timer.current);
      abort.current?.abort();
      if(recorder.current && recorder.current.state !== 'inactive') {
        recorder.current.onstop = null;
        recorder.current.stop();
      }
      stream.current?.getTracks().forEach(t=>t.stop());
      if('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  function clearFeedback() { setError(null); setFeedback(null); }
  function chooseLevel(next: Level) { setLevel(next); setWordIndex(0); clearFeedback(); }
  function move(delta: number) { setWordIndex((i)=>(i+delta+words.length)%Math.max(words.length,1)); clearFeedback(); }

  function speak(rate: 1 | .7) {
    if(locked) return;
    if(!('speechSynthesis' in window)) { setError('Audio playback is not supported in this browser.'); return; }
    const generation=++speechGeneration.current;
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(word.word);
    const voices=window.speechSynthesis.getVoices();
    const preferred=voices.find(v=>v.lang.toLowerCase()==='en-in') ?? voices.find(v=>v.lang.toLowerCase()==='en-gb') ?? voices.find(v=>v.lang.toLowerCase().startsWith('en'));
    if(preferred) utterance.voice=preferred;
    utterance.lang=preferred?.lang??'en-IN'; utterance.rate=rate;
    setSpeaking(rate===1?'normal':'slow'); setError(null);
    const done=()=>{if(active.current&&speechGeneration.current===generation)setSpeaking(null);};
    utterance.onend=done;
    utterance.onerror=()=>{done();if(active.current&&speechGeneration.current===generation)setError('Playback could not start. Please try again.');};
    window.speechSynthesis.speak(utterance);
  }

  async function analyze(blob: Blob, target: string) {
    if(!active.current) return;
    setPhase('checking');
    const controller=new AbortController();abort.current=controller;
    const deadline=setTimeout(()=>controller.abort(),45000);
    try {
      if(!blob.size) throw new Error('No sound was recorded. Please try again.');
      const body=new FormData();
      body.append('audio',blob,blob.type.includes('mp4')?'attempt.mp4':'attempt.webm');
      body.append('word',target);body.append('leniency','indian_english');
      const res=await fetch('/api/v1/student/pronunciation/attempt',{method:'POST',body,credentials:'include',signal:controller.signal});
      if(!res.ok) {
        if(res.status===503) throw new Error('Speech checking is unavailable right now. You can still listen to and practice the words.');
        if(res.status===401) throw new Error('Your session has expired. Please sign in again.');
        throw new Error('We could not check this recording. Please try again.');
      }
      const result=await res.json() as AnalysisResult;
      if(active.current){setFeedback(result);void queryClient.invalidateQueries({queryKey:['pronunciation-words']});}
    } catch(e) {
      if(active.current)setError(e instanceof Error && e.name!=='AbortError'?e.message:'Speech checking timed out. Please try again.');
    } finally {
      clearTimeout(deadline);abort.current=null;busy.current=false;
      if(active.current)setPhase('idle');
    }
  }
  function stopRecording() {
    if(timer.current)clearTimeout(timer.current);
    if(recorder.current?.state==='recording'){setPhase('checking');recorder.current.stop();}
  }
  async function startRecording() {
    if(busy.current||locked)return;
    clearFeedback();busy.current=true;setPhase('requesting');
    try {
      if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw new Error('Microphone access requires a supported browser and HTTPS or localhost.');
      const media=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}});
      if(!active.current){media.getTracks().forEach(t=>t.stop());return;}
      stream.current=media;
      const chunks:Blob[]=[];
      const recording=new MediaRecorder(media);
      recorder.current=recording;
      recording.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recording.onstop=()=>{
        if(timer.current)clearTimeout(timer.current);
        media.getTracks().forEach(t=>t.stop());stream.current=null;recorder.current=null;
        void analyze(new Blob(chunks,{type:recording.mimeType||'audio/webm'}),word.word);
      };
      recording.onerror=()=>{
        if(timer.current)clearTimeout(timer.current);
        media.getTracks().forEach(t=>t.stop());recording.onstop=null;recorder.current=null;stream.current=null;
        busy.current=false;if(active.current){setPhase('idle');setError('Recording failed. Please try again.');}
      };
      recording.start();setPhase('recording');timer.current=setTimeout(stopRecording,MAX_RECORDING_MS);
    } catch(e) {
      stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;busy.current=false;
      if(active.current){setPhase('idle');setError(e instanceof Error&&e.message.includes('HTTPS')?e.message:'Microphone permission is needed. Allow access and try again.');}
    }
  }

  return <section className="practice-section" aria-labelledby="practice-title">
    <header className="practice-header">
      <div><p className="practice-eyebrow"><AudioLines size={17} aria-hidden="true"/> Speech practice</p>
        <h2 id="practice-title">Find your voice.</h2><p>Listen to a word, say it aloud, and practise at your own pace.</p></div>
      <div className="practice-today"><span>Today's practice</span><strong>{data?data.today_count:'—'}</strong><small>Checked attempts</small></div>
    </header>
    <div className="practice-body">
      <div className="practice-level-heading"><h3>Choose your level</h3><label className="practice-starter"><input type="checkbox" checked={starterOnly} disabled={locked} onChange={e=>{setStarterOnly(e.target.checked);setWordIndex(0);clearFeedback();}}/> Starter set</label></div>
      <div className="practice-levels" role="group" aria-label="Difficulty level">
        {levels.map(l=><button key={l} type="button" aria-pressed={level===l} disabled={locked} onClick={()=>chooseLevel(l)}><span>{LEVEL_LABELS[l].title}</span><small>{['Early sounds','Growing sounds','Sound blends','Longer words'][l-1]}</small>{level===l&&<Check size={16} aria-hidden="true"/>}</button>)}
      </div>
      <p className="practice-level-hint">{LEVEL_LABELS[level].subtitle}{isError?' · Using the offline word list.':''}</p>
      <div className="practice-word">
        <div className="practice-word-meta"><span>{word.theme}</span><span>Word {index+1} of {words.length}</span></div>
        <progress className="practice-progress" aria-label="Position in word list" max={Math.max(1,words.length)} value={index+1}/>
        <div key={word.id} className="practice-word-content" aria-live="polite">
          <p className="practice-prompt">Your word</p><p className="practice-display-word">{word.word}</p>
          <p className="practice-syllables">{word.syllables.join(' · ')}</p>
        </div>
        <div className="practice-controls">
          <Button type="button" variant="outline" onClick={()=>speak(1)} disabled={locked}><Volume2 size={19}/>{speaking==='normal'?'Playing…':'Hear word'}</Button>
          <Button type="button" variant="outline" onClick={()=>speak(.7)} disabled={locked}><Headphones size={19}/>{speaking==='slow'?'Playing…':'Hear slowly'}</Button>
          <Button type="button" variant="primary" className={phase==='recording'?'practice-recording':'practice-speak'} onClick={()=>phase==='recording'?stopRecording():void startRecording()} disabled={phase==='requesting'||phase==='checking'||speaking!==null} loading={phase==='checking'}>{phase==='recording'?<Square size={18}/>:<Mic size={19}/>} {phase==='recording'?'Stop recording':phase==='requesting'?'Connecting…':phase==='checking'?'Checking…':'Tap to speak'}</Button>
        </div>
        <p className="practice-state" role="status">{phase==='recording'?<><span className="practice-record-dot"/> Recording · up to 15 seconds</>:phase==='checking'?'Checking your recording…':phase==='requesting'?'Waiting for microphone permission…':speaking?'Listen carefully.':'Take your time. There is no rush.'}</p>
        <div className="practice-word-nav"><Button type="button" variant="ghost" disabled={locked} onClick={()=>move(-1)}><ArrowLeft size={18}/> Previous word</Button><Button type="button" variant="ghost" disabled={locked} onClick={()=>move(1)}>Next word <ArrowRight size={18}/></Button></div>
      </div>
      {error&&<div className="practice-notice" role="alert"><CircleHelp size={20}/><p>{error}</p></div>}
      {feedback&&<div className="practice-feedback" role="status">
        <div className="practice-feedback-head"><div><p className="practice-eyebrow">{feedback.status==='ok'?'Your practice feedback':'Try another recording'}</p><h3>{feedback.grade_label}</h3><p>{feedback.encouraging_message}</p></div>{feedback.status==='ok'&&<div className="practice-score"><strong>{feedback.score}%</strong><span>Sound match</span></div>}</div>
        {feedback.status==='ok'&&feedback.phoneme_diffs.length>0&&<div className="practice-sounds"><h4>Individual sounds</h4><div>{feedback.phoneme_diffs.map((d,i)=><span key={i} data-status={d.status} title={phonemeLabels[d.status]}><strong>/{d.expected}/</strong><small>{phonemeLabels[d.status]}</small></span>)}</div></div>}
        <div className="practice-tip"><strong>Helpful tip</strong><p>{feedback.primary_tip}</p></div>
        <p className="practice-disclaimer">This is automated practice feedback, not a clinical assessment. Accents and speaking styles vary.</p>
      </div>}
      <p className="practice-privacy"><ShieldCheck size={18} aria-hidden="true"/> Your recording is sent for speech checking; the app stores attempt information, not the audio recording.</p>
    </div>
  </section>;
}
