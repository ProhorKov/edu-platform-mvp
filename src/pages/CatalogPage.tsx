import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../services/appContext';
import { getCategoryName, getSeatStatus, getTeacherName } from '../services/courseService';
import { calculateProgress } from '../utils/progress';

export function CatalogPage() {
  const { state, currentUser } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState('all');

  const courses = useMemo(
    () =>
      state.courses.filter((course) => {
        const matchesQuery = course.title.toLowerCase().includes(query.toLowerCase());
        const matchesCategory = category === 'all' || course.categoryId === category;
        const matchesLevel = level === 'all' || course.level === level;
        return course.status !== 'archived' && matchesQuery && matchesCategory && matchesLevel;
      }),
    [state.courses, query, category, level]
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Каталог курсов</h1>
          <p className="muted">Поиск, фильтры и карточки с доступностью мест.</p>
        </div>
      </div>
      <div className="filters">
        <input placeholder="Поиск по названию" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">Все категории</option>
          {state.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="all">Любой уровень</option>
          <option value="начальный">Начальный</option>
          <option value="средний">Средний</option>
          <option value="продвинутый">Продвинутый</option>
        </select>
      </div>

      {courses.length === 0 ? (
        <EmptyState title="Курсы не найдены" text="Измените поиск или фильтры." />
      ) : (
        <section className="grid three">
          {courses.map((course) => {
            const progress = state.progress.find((item) => item.studentId === currentUser?.id && item.courseId === course.id);
            return (
              <Card key={course.id} className="course-card">
                <StatusBadge value={getSeatStatus(course.freeSeats)} />
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <dl className="meta">
                  <div><dt>Категория</dt><dd>{getCategoryName(state, course.categoryId)}</dd></div>
                  <div><dt>Преподаватель</dt><dd>{getTeacherName(state, course.teacherId)}</dd></div>
                  <div><dt>Модули</dt><dd>{course.modules.length}</dd></div>
                  <div><dt>Свободно</dt><dd>{course.freeSeats} из {course.totalSeats}</dd></div>
                </dl>
                {progress && <ProgressBar value={calculateProgress(course, progress)} />}
                <Link to={`/courses/${course.id}`}><Button>Подробнее</Button></Link>
              </Card>
            );
          })}
        </section>
      )}
    </div>
  );
}
