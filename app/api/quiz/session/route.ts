/**
 * POST /api/quiz/session
 *
 * Starts (or resumes) the server-side timer for a test and returns the
 * authoritative seconds remaining. Called by QuizClient on mount for
 * non-premium users.
 *
 * - Premium users → { unlimited: true } (never timed).
 * - Free Code 8 / Code 10 Test 1 → 20-minute completion window. An expired
 *   window is reset so the learner can retry.
 * - Other tests → 3-minute free preview, then locked.
 *
 * Body: { courseId: number, testNumber: number }
 */
import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { hasQuizAccess } from '@/lib/access'
import { FREE_PREVIEW_SECONDS, ANON_COOKIE } from '@/lib/quiz-session'
import { FREE_TEST1_SECONDS, isFreeLearnersTest1 } from '@/lib/free-test'

function remainingFrom(startedAtIso: string, durationSeconds: number): number {
  const elapsed = (Date.now() - new Date(startedAtIso).getTime()) / 1000
  return Math.max(0, Math.ceil(durationSeconds - elapsed))
}

export async function POST(req: NextRequest) {
  let courseId: number | undefined
  let testNumber: number | undefined
  try {
    ({ courseId, testNumber } = await req.json())
  } catch {
    return NextResponse.json({ error: 'Invalid body.' }, { status: 400 })
  }
  if (courseId == null || testNumber == null) {
    return NextResponse.json({ error: 'courseId and testNumber are required.' }, { status: 400 })
  }

  if (await hasQuizAccess()) return NextResponse.json({ unlimited: true })

  const admin = createAdminClient()
  const { data: course } = await admin.from('courses').select('code').eq('id', courseId).maybeSingle()
  const freeTest1 = isFreeLearnersTest1(course?.code, testNumber)
  const durationSeconds = freeTest1 ? FREE_TEST1_SECONDS : FREE_PREVIEW_SECONDS

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let sid = cookies().get(ANON_COOKIE)?.value
  if (!user && !sid) {
    sid = randomUUID()
    cookies().set(ANON_COOKIE, sid, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    })
  }

  const match = <T extends { eq: (column: string, value: string) => T }>(q: T): T =>
    user ? q.eq('user_id', user.id) : q.eq('session_key', sid!)

  const { data: existing, error: selectErr } = await match(
    admin.from('quiz_sessions')
      .select('started_at')
      .eq('course_id', courseId)
      .eq('test_number', testNumber)
      .limit(1),
  ).maybeSingle()

  if (selectErr && (selectErr.code === 'PGRST205' || selectErr.message?.includes('schema cache'))) {
    console.error('[quiz/session] schema cache miss for quiz_sessions — failing open:', selectErr.message)
    return NextResponse.json({ remaining: durationSeconds, locked: false, freeTest1 })
  }

  let startedAt = existing?.started_at as string | undefined

  if (startedAt && freeTest1 && remainingFrom(startedAt, durationSeconds) <= 0) {
    const { data: reset } = await match(
      admin.from('quiz_sessions')
        .update({ started_at: new Date().toISOString() })
        .eq('course_id', courseId)
        .eq('test_number', testNumber),
    ).select('started_at').maybeSingle()
    startedAt = reset?.started_at ?? new Date().toISOString()
  }

  if (!startedAt) {
    const { data: inserted, error } = await admin
      .from('quiz_sessions')
      .insert({
        user_id:     user?.id ?? null,
        session_key: user ? null : sid,
        course_id:   courseId,
        test_number: testNumber,
      })
      .select('started_at')
      .maybeSingle()

    if (error) {
      if (error.code === '23505') {
        const { data: again } = await match(
          admin.from('quiz_sessions')
            .select('started_at')
            .eq('course_id', courseId)
            .eq('test_number', testNumber)
            .limit(1),
        ).maybeSingle()
        startedAt = again?.started_at
      } else {
        console.error('[quiz/session] insert error:', error.message)
        return NextResponse.json({ remaining: durationSeconds, locked: false, freeTest1 })
      }
    } else {
      startedAt = inserted?.started_at
    }
  }

  const remaining = startedAt ? remainingFrom(startedAt, durationSeconds) : durationSeconds
  return NextResponse.json({
    remaining,
    locked: freeTest1 ? false : remaining <= 0,
    freeTest1,
  })
}
