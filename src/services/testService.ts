import { AppState, CourseTest, TestResult } from '../types';
import { addActivity } from './activityService';
import { addNotification } from './notificationService';

export function calculateTestScore(test: CourseTest, answers: Record<string, string | string[]>) {
  const correct = test.questions.filter((question) => {
    const answer = answers[question.id];
    if (Array.isArray(question.correctAnswer)) {
      return Array.isArray(answer) && question.correctAnswer.sort().join('|') === [...answer].sort().join('|');
    }
    return String(answer ?? '').trim().toLowerCase() === String(question.correctAnswer).trim().toLowerCase();
  }).length;
  return Math.round((correct / test.questions.length) * 100);
}

export function completeTest(
  state: AppState,
  studentId: string,
  courseId: string,
  test: CourseTest,
  answers: Record<string, string | string[]>
) {
  const score = calculateTestScore(test, answers);
  const result: TestResult = {
    id: `tr-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    studentId,
    courseId,
    testId: test.id,
    score,
    completedAt: new Date().toISOString()
  };
  state.testResults.push(result);

  const progress = state.progress.find((item) => item.studentId === studentId && item.courseId === courseId);
  if (progress && !progress.completedTestIds.includes(test.id)) progress.completedTestIds.push(test.id);

  addNotification(state, studentId, 'system', 'Тест завершён', `Ваш результат по тесту «${test.title}»: ${score}%.`);
  addActivity(state, `Студент прошёл тест «${test.title}» на ${score}%`, studentId);
  return result;
}
