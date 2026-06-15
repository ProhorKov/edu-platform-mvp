import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Modal } from '../components/Modal';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../services/appContext';
import { createCourse } from '../services/courseService';
import { Course, CourseStatus } from '../types';
import { average, calculateProgress } from '../utils/progress';

export function TeacherDashboardPage() {
  const { state, currentUser, updateState } = useApp();
  const [isCreateOpen, setCreateOpen] = useState(false);
  const courses = state.courses.filter((course) => course.teacherId === currentUser?.id);
  const courseIds = courses.map((course) => course.id);
  const submissions = state.submissions.filter((submission) => courseIds.includes(submission.courseId));
  const progressValues = state.progress
    .filter((item) => courseIds.includes(item.courseId))
    .map((item) => calculateProgress(state.courses.find((course) => course.id === item.courseId)!, item));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Кабинет преподавателя</h1>
          <p className="muted">Курсы, проверки и аналитика по прохождению.</p>
        </div>
      </div>
      <section className="grid four">
        <Card><h3>Курсов</h3><strong className="metric">{courses.length}</strong></Card>
        <Card><h3>Студентов</h3><strong className="metric">{state.enrollments.filter((item) => courseIds.includes(item.courseId)).length}</strong></Card>
        <Card><h3>На проверке</h3><strong className="metric">{submissions.filter((item) => item.status === 'submitted').length}</strong></Card>
        <Card><h3>Средний прогресс</h3><ProgressBar value={average(progressValues)} /></Card>
      </section>
      <section className="grid three">
        <Button onClick={() => setCreateOpen(true)}>Создать курс</Button>
        {courses[0] ? (
          <Link to={`/teacher/courses/${courses[0].id}`}><Button variant="secondary">Добавить материал</Button></Link>
        ) : (
          <Button variant="secondary" disabled>Добавить материал</Button>
        )}
        <Link to="/teacher/reviews"><Button variant="ghost">Проверить задания</Button></Link>
      </section>
      <section className="grid two">
        {courses.map((course) => (
          <Card key={course.id}>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <Link to={`/teacher/courses/${course.id}`}><Button>Управлять курсом</Button></Link>
          </Card>
        ))}
      </section>
      {isCreateOpen && <CreateCourseModal onClose={() => setCreateOpen(false)} />}
    </div>
  );
}

function CreateCourseModal({ onClose }: { onClose: () => void }) {
  const { state, currentUser, updateState } = useApp();
  const firstCategory = state.categories[0]?.id ?? '';
  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: firstCategory,
    level: 'начальный' as Course['level'],
    totalSeats: '20',
    status: 'draft' as CourseStatus
  });
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!currentUser) return;
    setError('');
    try {
      updateState(
        (draft) =>
          createCourse(draft, currentUser.id, {
            title: form.title,
            description: form.description,
            categoryId: form.categoryId,
            level: form.level,
            totalSeats: Number(form.totalSeats),
            status: form.status
          }),
        'Курс создан'
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать курс');
    }
  }

  return (
    <Modal title="Создать курс" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Название<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>Описание<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label>
          Категория
          <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            {state.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>
          Уровень
          <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value as Course['level'] })}>
            <option value="начальный">Начальный</option>
            <option value="средний">Средний</option>
            <option value="продвинутый">Продвинутый</option>
          </select>
        </label>
        <label>Количество мест<input type="number" min="1" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} /></label>
        <label>
          Статус
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CourseStatus })}>
            <option value="draft">Черновик</option>
            <option value="published">Опубликован</option>
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <Button type="submit">Создать курс</Button>
      </form>
    </Modal>
  );
}
