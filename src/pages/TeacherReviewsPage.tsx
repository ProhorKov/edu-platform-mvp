import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../services/appContext';
import { reviewSubmission } from '../services/assignmentService';

export function TeacherReviewsPage() {
  const { state, currentUser, updateState } = useApp();
  const [courseFilter, setCourseFilter] = useState('all');
  const [status, setStatus] = useState('all');
  const [grade, setGrade] = useState('90');
  const [comment, setComment] = useState('Работа проверена, результат засчитан.');
  const courses = state.courses.filter((course) => course.teacherId === currentUser?.id);
  const courseIds = courses.map((course) => course.id);
  const submissions = useMemo(
    () => state.submissions.filter((item) => courseIds.includes(item.courseId) && (courseFilter === 'all' || item.courseId === courseFilter) && (status === 'all' || item.status === status)),
    [state.submissions, courseIds, courseFilter, status]
  );

  return (
    <div className="page">
      <h1>Проверка заданий</h1>
      <div className="filters">
        <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
          <option value="all">Все курсы</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Любой статус</option>
          <option value="submitted">Отправлено</option>
          <option value="reviewed">Проверено</option>
        </select>
      </div>
      {submissions.length === 0 ? <EmptyState title="Работ нет" text="Измените фильтр или дождитесь отправки задания." /> : (
        <section className="grid one">
          {submissions.map((submission) => {
            const student = state.users.find((user) => user.id === submission.studentId);
            const course = state.courses.find((item) => item.id === submission.courseId);
            return (
              <Card key={submission.id}>
                <div className="list-row">
                  <div>
                    <StatusBadge value={submission.status === 'reviewed' ? 'проверено' : 'отправлено'} />
                    <h3>{student?.fullName} · {course?.title}</h3>
                    <p>{submission.answer}</p>
                    {submission.file ? (
                      <p className="muted">
                        Файл: <a className="text-link" href={submission.file.dataUrl} download={submission.file.name}>{submission.file.name}</a>
                        {' '}· {(submission.file.size / 1024).toFixed(1)} КБ
                      </p>
                    ) : submission.fileName && <p className="muted">Файл: {submission.fileName}</p>}
                  </div>
                  <div className="review-box">
                    <input value={grade} onChange={(e) => setGrade(e.target.value)} aria-label="Оценка" />
                    <textarea value={comment} onChange={(e) => setComment(e.target.value)} aria-label="Комментарий" />
                    <Button onClick={() => updateState((draft) => reviewSubmission(draft, submission.id, Number(grade), comment), 'Работа проверена')}>
                      Проверить
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </section>
      )}
    </div>
  );
}
