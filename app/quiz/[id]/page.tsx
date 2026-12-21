import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { hasQuizAccess } from '@/lib/access'
import { readQuizTiming } from '@/lib/quiz-session'
import { FREE_TEST1_SECONDS, isFreeLearnersTest1 } from '@/lib/free-test'
import { courseDisplayTitle } from '@/lib/course-labels'
import QuizClient from '@/components/QuizClient'
import QuizPaywall from '@/components/QuizPaywall'
import type { Course, QuizQuestion } from '@/lib/types'

export const dynamic = 'force-dynamic'

interface Props {
  params:      { id: string }
  searchParams: { test?: string }
}

export default async function QuizPage({ params, searchParams }: Props) {
  const testNumber = Number(searchParams.test ?? 1)

  const premium = await hasQuizAccess()

  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('*')
    .eq('id', params.id)
    .single()

  if (courseError || !course) notFound()

  const { data: questions, error: qError } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('course_id', params.id)
    .eq('test_number', testNumber)
    .order('id')

  if (qError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-red-500 text-center">Failed to load questions: {qError.message}</p>
      </div>
    )
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-500 mb-4">No questions found for this test.</p>
          <a href={`/courses/${params.id}`} className="text-brand-600 hover:underline">← Back to Course</a>
        </div>
      </div>
    )
  }

  const c = course as Course
  const displayTitle = courseDisplayTitle(c)
  const freeTest1 = !premium && isFreeLearnersTest1(c.code, testNumber)

  let initialSeconds: number | undefined
  if (!premium && !freeTest1) {
    const timing = await readQuizTiming(c.id, testNumber)
    if (timing.locked) return <QuizPaywall courseId={c.id} />
    initialSeconds = timing.remaining
  } else if (freeTest1) {
    const timing = await readQuizTiming(c.id, testNumber, FREE_TEST1_SECONDS)
    initialSeconds = timing.remaining > 0 ? timing.remaining : FREE_TEST1_SECONDS
  }

  return (
    <QuizClient
      questions={questions as QuizQuestion[]}
      courseTitle={displayTitle}
      courseCode={c.code}
      courseId={c.id}
      testNumber={testNumber}
      isPremium={premium}
      initialSeconds={initialSeconds}
      freeTest1={freeTest1}
      splitScoring={testNumber === 2 && ['code8', 'code10'].includes(c.code)}
    />
  )
}
