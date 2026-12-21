/**
 * POST /api/quiz/free-test1/submit
 *
 * Scores a Code 8 or Code 10 Test 1 attempt on the server, out of the
 * questions the learner answered in the time (not the whole test): answer 20
 * and 20 is the 100%. 80% or higher of those sets a signed discount cookie
 * used by checkout.
 *
 * Body: { courseId, testNumber, answers: Record<questionId, 'A'|'B'|'C'> }
 */
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import {
  isFreeLearnersTest1,
  qualifiesForTest1Discount,
  scorePercent,
} from '@/lib/free-test'
import {
  TEST1_DISCOUNT_COOKIE,
  createTest1DiscountToken,
  readTest1DiscountClaim,
} from '@/lib/test1-discount'

export const dynamic = 'force-dynamic'

type Option = 'A' | 'B' | 'C'

export async function POST(req: NextRequest) {
  let body: { courseId?: number; testNumber?: number; answers?: Record<string, Option> }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid body.' }, { status: 400 })
  }

  const courseId = Number(body.courseId)
  const testNumber = Number(body.testNumber)
  const answers = body.answers ?? {}
  if (!Number.isInteger(courseId) || !Number.isInteger(testNumber)) {
    return NextResponse.json({ error: 'courseId and testNumber are required.' }, { status: 400 })
  }

  const { data: course } = await supabase.from('courses').select('id, code').eq('id', courseId).maybeSingle()
  if (!course || !isFreeLearnersTest1(course.code, testNumber)) {
    return NextResponse.json({ error: 'This discount applies only to Code 8 Test 1 and Code 10, 11 & 14 Test 1.' }, { status: 400 })
  }

  const { data: questions, error } = await supabase
    .from('quiz_questions')
    .select('id, correct_answer')
    .eq('course_id', courseId)
    .eq('test_number', testNumber)
  if (error || !questions || questions.length === 0) {
    return NextResponse.json({ error: 'Could not score this test. Please try again.' }, { status: 500 })
  }

  const isOption = (value: unknown): value is Option => value === 'A' || value === 'B' || value === 'C'
  const answered = questions.filter(question => isOption(answers[String(question.id)]))
  const score = answered.filter(question => answers[String(question.id)] === question.correct_answer).length
  const total = answered.length
  const qualified = qualifiesForTest1Discount(score, total)
  const existing = readTest1DiscountClaim()

  const res = NextResponse.json({
    score,
    total,
    percentage: scorePercent(score, total),
    qualified,
    discountActive: qualified || Boolean(existing),
  })

  if (qualified) {
    const token = createTest1DiscountToken({ courseId, score, total })
    res.cookies.set(TEST1_DISCOUNT_COOKIE, token.value, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.nextUrl.protocol === 'https:',
      path: '/',
      maxAge: token.maxAgeSeconds,
    })
  }

  return res
}
