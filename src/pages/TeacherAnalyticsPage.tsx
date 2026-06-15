import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../services/appContext';
import { average, calculateProgress } from '../utils/progress';

export function TeacherAnalyticsPage() {
  const { state, currentUser } = useApp();
  const courses = state.courses.filter((course) => course.teacherId === currentUser?.id);
  const courseIds = courses.map((course) => course.id);
  const progressRows = state.progress.filter((item) => courseIds.includes(item.courseId));
  const values = progressRows.map((row) => calculateProgress(state.courses.find((course) => course.id === row.courseId)!, row));

  return (
    <div className="page">
      <h1>Аналитика преподавателя</h1>
      <section className="grid four">
        <Card><h3>Студентов</h3><strong className="metric">{state.enrollments.filter((item) => courseIds.includes(item.courseId)).length}</strong></Card>
        <Card><h3>Средний прогресс</h3><ProgressBar value={average(values)} /></Card>
        <Card><h3>Отправлено работ</h3><strong className="metric">{state.submissions.filter((item) => courseIds.includes(item.courseId)).length}</strong></Card>
        <Card><h3>Проверено работ</h3><strong className="metric">{state.submissions.filter((item) => courseIds.includes(item.courseId) && item.status === 'reviewed').length}</strong></Card>
      </section>
      <Card>
        <h2>Студенты</h2>
        {progressRows.map((row) => {
          const user = state.users.find((item) => item.id === row.studentId);
          const course = state.courses.find((item) => item.id === row.courseId)!;
          return (
            <div className="list-row" key={`${row.studentId}-${row.courseId}`}>
              <div><strong>{user?.fullName}</strong><p>{course.title}</p></div>
              <ProgressBar value={calculateProgress(course, row)} />
            </div>
          );
        })}
      </Card>
    </div>
  );
}
