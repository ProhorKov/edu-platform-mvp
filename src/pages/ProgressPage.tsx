import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../services/appContext';
import { calculateProgress, average } from '../utils/progress';

export function ProgressPage() {
  const { state, currentUser } = useApp();
  const rows = state.progress.filter((item) => item.studentId === currentUser?.id);
  const values = rows.map((row) => calculateProgress(state.courses.find((course) => course.id === row.courseId)!, row));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Прогресс студента</h1>
          <p className="muted">Материалы, задания, тесты, оценки и комментарии.</p>
        </div>
        <ProgressBar value={average(values)} />
      </div>
      {rows.length === 0 ? <EmptyState title="Нет прогресса" text="Запишитесь на курс, чтобы начать обучение." /> : (
        <section className="grid two">
          {rows.map((row) => {
            const course = state.courses.find((item) => item.id === row.courseId)!;
            const submissions = state.submissions.filter((item) => item.studentId === row.studentId && item.courseId === row.courseId);
            const results = state.testResults.filter((item) => item.studentId === row.studentId && item.courseId === row.courseId);
            return (
              <Card key={row.courseId}>
                <h2>{course.title}</h2>
                <ProgressBar value={calculateProgress(course, row)} />
                <p>Пройдено материалов: {row.completedMaterialIds.length}</p>
                <p>Отправлено заданий: {row.submittedAssignmentIds.length}</p>
                <p>Пройдено тестов: {row.completedTestIds.length}</p>
                <h3>Оценки</h3>
                {submissions.map((submission) => (
                  <div className="list-row compact" key={submission.id}>
                    <strong>{submission.status === 'reviewed' ? `${submission.grade} баллов` : 'На проверке'}</strong>
                    <span>{submission.comment ?? 'Комментарий появится после проверки'}</span>
                  </div>
                ))}
                <h3>Результаты тестов</h3>
                {results.map((result) => <p key={result.id}>{result.score}% · {new Date(result.completedAt).toLocaleDateString('ru-RU')}</p>)}
              </Card>
            );
          })}
        </section>
      )}
    </div>
  );
}
