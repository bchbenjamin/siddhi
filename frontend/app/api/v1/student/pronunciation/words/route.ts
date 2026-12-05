import { NextRequest, NextResponse } from 'next/server';
import { currentUser, database } from '../../../../../../lib/server/auth';
import { LEVEL_LABELS, WORD_BANK } from '../../../../../../src/features/student/pronunciationData';

export async function GET(request: NextRequest) {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ detail: 'Authentication required' }, { status: 401 });
    }

    if (user.active_role !== 'student') return NextResponse.json({ detail: 'Student access only' }, { status: 403 });
    const levelParam = request.nextUrl.searchParams.get('level');
    const starterOnly = request.nextUrl.searchParams.get('starter_only') === 'true';

    let words = WORD_BANK;
    if (levelParam) {
      const levelNum = Number(levelParam);
      if ([1, 2, 3, 4].includes(levelNum)) {
        words = words.filter((w) => w.level === levelNum);
      }
    }
    if (starterOnly) {
      words = words.filter((w) => w.starter_set);
    }

    let attempts: Array<{
      id: string;
      word: string;
      level: number;
      score: number;
      primary_tip: string | null;
      attempted_at: string;
    }> = [];
    let todayCount = 0;

    try {
      const studentRes = await database().query<{ id: string }>(
        'SELECT id FROM students WHERE login_user_id = $1 LIMIT 1',
        [user.id]
      );
      const studentId = studentRes.rows[0]?.id;
      if (studentId) {
        const histRes = await database().query<{
          id: string;
          word: string;
          level: number;
          score: number;
          primary_tip: string | null;
          attempted_at: string;
        }>(
          `SELECT id, word, level, score, primary_tip, attempted_at
           FROM pronunciation_attempts
           WHERE student_id = $1
           ORDER BY attempted_at DESC
           LIMIT 20`,
          [studentId]
        );
        attempts = histRes.rows;

        const todayRes = await database().query<{ cnt: string }>(
          `SELECT COUNT(*)::text AS cnt
           FROM pronunciation_attempts
           WHERE student_id = $1 AND attempted_at::date = CURRENT_DATE`,
          [studentId]
        );
        todayCount = Number(todayRes.rows[0]?.cnt ?? 0);
      }
    } catch {
      // Table may not be migrated yet in local dev; return empty history gracefully
    }

    return NextResponse.json({
      levels: LEVEL_LABELS,
      words,
      attempts,
      today_count: todayCount,
    });
  } catch (error) {
    console.error('[pronunciation/words]', error);
    return NextResponse.json({ detail: 'Failed to load pronunciation words' }, { status: 500 });
  }
}
