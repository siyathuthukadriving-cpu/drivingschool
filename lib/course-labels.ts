/**
 * Display labels for practice-test courses.
 *
 * Titles shown on /courses, /courses/[id] and quiz headers are read from the
 * Supabase `courses` table. These helpers overlay the current public names so
 * Code 10 tests appear as "Code 10, 11 & 14" even before the live rows change.
 */

export const CODE10_COURSE_LABEL = 'Code 10, 11 & 14'
export const FINAL_TEST_LABEL = 'Final Test Code 8, 10, 11, 14 and Motorcycle'

export function courseDisplayTitle(course: { code?: string | null; title: string }): string {
  if (course.code === 'code10') return `${CODE10_COURSE_LABEL} — Heavy Motor Vehicle`
  if (course.code === 'final-k53') return FINAL_TEST_LABEL
  return course.title
}

export function courseDisplayDescription(course: { code?: string | null; description: string | null }): string | null {
  if (course.code === 'code10') {
    return "Study material and quizzes for the Code 10, 11 & 14 K53 learner's licence test."
  }
  return course.description
}

export function formatLicenceCodeLabel(code: string): string {
  if (code === 'code10') return CODE10_COURSE_LABEL
  if (code === 'code8') return 'Code 8'
  if (code === 'code14') return 'Code 14'
  if (code === 'final-k53') return FINAL_TEST_LABEL
  return code.replace('code', 'Code ')
}
