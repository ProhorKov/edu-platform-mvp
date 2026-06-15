import { AppState, Submission, UploadedFile } from '../types';
import { addActivity } from './activityService';
import { addNotification } from './notificationService';

export function submitAssignment(
  state: AppState,
  studentId: string,
  courseId: string,
  assignmentId: string,
  answer: string,
  file?: UploadedFile
) {
  if (!answer.trim()) throw new Error('Введите текст ответа');
  const existing = state.submissions.find(
    (submission) =>
      submission.studentId === studentId && submission.courseId === courseId && submission.assignmentId === assignmentId
  );

  const submission: Submission =
    existing ??
    {
      id: `sub-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      studentId,
      courseId,
      assignmentId,
      answer,
      fileName: file?.name,
      file,
      status: 'submitted',
      submittedAt: new Date().toISOString()
    };

  submission.answer = answer;
  submission.fileName = file?.name;
  submission.file = file;
  submission.status = 'submitted';
  submission.submittedAt = new Date().toISOString();
  delete submission.grade;
  delete submission.comment;

  if (!existing) state.submissions.push(submission);

  const progress = state.progress.find((item) => item.studentId === studentId && item.courseId === courseId);
  if (progress && !progress.submittedAssignmentIds.includes(assignmentId)) {
    progress.submittedAssignmentIds.push(assignmentId);
  }

  addNotification(state, studentId, 'assignment', 'Задание отправлено', 'Работа передана преподавателю на проверку.');
  addActivity(state, `Студент отправил задание${file ? ` с файлом «${file.name}»` : ''}`, studentId);
  return submission;
}

export function reviewSubmission(state: AppState, submissionId: string, grade: number, comment: string) {
  const submission = state.submissions.find((item) => item.id === submissionId);
  if (!submission) throw new Error('Работа не найдена');
  submission.status = 'reviewed';
  submission.grade = grade;
  submission.comment = comment;
  addNotification(
    state,
    submission.studentId,
    'review',
    'Работа проверена',
    `Оценка: ${grade}. Комментарий: ${comment || 'без комментария'}.`
  );
  addActivity(state, `Работа студента проверена: ${grade} баллов`, submission.studentId);
  return submission;
}
