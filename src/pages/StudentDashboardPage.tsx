import { Link } from 'react-router-dom';
import { BookOpen, ClipboardList, LineChart } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../services/appContext';
import { calculateProgress, average } from '../utils/progress';

export function StudentDashboardPage() {
  const { state, currentUser } = useApp();
  const myEnrollments = state.enrollments.filter((item) => item.studentId === currentUser?.id);
  const myCourses = myEnrollments.map((enrollment) => state.courses.find((course) => course.id === enrollment.courseId)).filter(Boolean);
  const progressValues = myCourses.map((course) =>
    calculateProgress(course!, state.progress.find((item) => item.studentId === currentUser?.id && item.courseId === course!.id))
  );
  const notifications = state.notifications.filter((item) => item.userId === currentUser?.id).slice(0, 4);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Кабинет студента</h1>
          <p className="muted">Здравствуйте, {currentUser?.fullName ?? 'студент'}.</p>
        </div>
        <ProgressBar value={average(progressValues)} />
      </div>
      <section className="grid three">
        <Link to="/catalog"><Button icon={<BookOpen size={18} />}>Открыть каталог</Button></Link>
        <Link to={myCourses[0] ? `/learn/${myCourses[0].id}` : '/catalog'}><Button variant="secondary" icon={<ClipboardList size={18} />}>Открыть задания</Button></Link>
        <Link to="/progress"><Button variant="ghost" icon={<LineChart size={18} />}>Открыть прогресс</Button></Link>
      </section>
      <section className="grid two">
        <Card>
          <h2>Мои курсы</h2>
          {myCourses.length === 0 ? (
            <EmptyState title="Нет записей" text="Откройте каталог и запишитесь на курс." />
          ) : (
            myCourses.map((course) => {
              const progress = state.progress.find((item) => item.studentId === currentUser?.id && item.courseId === course!.id);
              return (
                <div className="list-row" key={course!.id}>
                  <div>
                    <strong>{course!.title}</strong>
                    <p>{course!.description}</p>
                  </div>
                  <ProgressBar value={calculateProgress(course!, progress)} />
                  <Link to={`/learn/${course!.id}`}><Button variant="secondary">Учиться</Button></Link>
                </div>
              );
            })
          )}
        </Card>
        <Card>
          <h2>Ближайшие дедлайны</h2>
          {myCourses.flatMap((course) => course!.modules.flatMap((module) => module.assignments)).slice(0, 5).map((assignment) => (
            <div className="list-row compact" key={assignment.id}>
              <strong>{assignment.title}</strong>
              <span>до {assignment.dueDate}</span>
            </div>
          ))}
        </Card>
        <Card>
          <h2>Последние уведомления</h2>
          {notifications.length ? notifications.map((notification) => (
            <div className="list-row compact" key={notification.id}>
              <strong>{notification.title}</strong>
              <span>{notification.message}</span>
            </div>
          )) : <EmptyState title="Пока тихо" text="Новые события появятся здесь." />}
        </Card>
      </section>
    </div>
  );
}
