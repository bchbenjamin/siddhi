import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { currentUser, database } from '../../../../../../lib/server/auth';
import { WORD_BANK } from '../../../../../../src/features/student/pronunciationData';

interface SpeechAnalysisResponse {
  status: 'ok' | 'retry_audio';
  word: string;
  target_phonemes: string;
  recognized_phonemes: string;
  score: number;
  grade_label: string;
  phoneme_diffs: Array<{ expected: string; actual: string | null; status: 'ok' | 'off' | 'missing' | 'uncertain' }>;
  primary_tip: string;
  encouraging_message: string;
}

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ detail: 'Authentication required' }, { status: 401 });
    }

    if (user.active_role !== 'student') return NextResponse.json({ detail: 'Student access only' }, { status: 403 });
    const formData = await request.formData();
    const audio = formData.get('audio');
    const word = String(formData.get('word') ?? '').trim();
    const leniency = String(formData.get('leniency') ?? 'indian_english');

    if (!word) {
      return NextResponse.json({ detail: 'Target word is required' }, { status: 400 });
    }

    const entry = WORD_BANK.find((w) => w.word.toLowerCase() === word.toLowerCase());
    if (!entry) return NextResponse.json({ detail: 'Unknown practice word' }, { status: 400 });
    if (!(audio instanceof Blob) || audio.size === 0 || audio.size > 5 * 1024 * 1024) {
      return NextResponse.json({ detail: 'A valid audio recording up to 5 MB is required' }, { status: 400 });
    }
    const level = entry.level;
    const speechUrl = process.env.SPEECH_SERVICE_URL;
    if (!speechUrl) return NextResponse.json({ detail: 'Speech checking is unavailable' }, { status: 503 });
    let analysis: SpeechAnalysisResponse;
    try {
      const forward = new FormData();
      forward.append('audio', audio, audio.type.includes('mp4') ? 'attempt.mp4' : 'attempt.webm');
      forward.append('word', entry.word);
      forward.append('leniency', leniency);
      const res = await fetch(`${speechUrl.replace(/\/$/, '')}/analyze`, {
        method: 'POST', body: forward, signal: AbortSignal.timeout(40000),
      });
      if (!res.ok) throw new Error('Speech service unavailable');
      analysis = await res.json() as SpeechAnalysisResponse;
      if (!['ok', 'retry_audio'].includes(analysis.status)) throw new Error('Invalid speech response');
    } catch {
      // Never fabricate or persist a score when the model is unavailable.
      return NextResponse.json({ detail: 'Speech checking is unavailable' }, { status: 503 });
    }

    // Persist metadata only (DPDP Act 2023: never store raw minor audio)
    if (analysis.status === 'ok') {
      try {
        const studentRes = await database().query<{ id: string; school_id: string }>(
          'SELECT id, school_id FROM students WHERE login_user_id = $1 LIMIT 1',
          [user.id]
        );
        const student = studentRes.rows[0];
        if (student) {
          await database().query(
            `INSERT INTO pronunciation_attempts
             (id, school_id, student_id, word, level, target_phonemes, recognized_phonemes, score, primary_tip)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              randomUUID(),
              student.school_id,
              student.id,
              word,
              level,
              analysis.target_phonemes,
              analysis.recognized_phonemes,
              analysis.score,
              analysis.primary_tip,
            ]
          );
        }
      } catch {
        // Ignore if table not migrated yet
      }
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('[pronunciation/attempt]', error);
    return NextResponse.json({ detail: 'Failed to analyze pronunciation attempt' }, { status: 500 });
  }
}
