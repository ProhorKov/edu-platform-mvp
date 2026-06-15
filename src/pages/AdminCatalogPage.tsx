import { FormEvent, useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../services/appContext';
import { addCategory, updateCourseStatus } from '../services/courseService';
import { CourseStatus } from '../types';

export function AdminCatalogPage() {
  const { state, updateState } = useApp();
  const [category, setCategory] = useState('');

  function submitCategory(event: FormEvent) {
    event.preventDefault();
    if (!category.trim()) return;
    updateState((draft) => addCategory(draft, category), 'Категория добавлена');
    setCategory('');
  }

  return (
    <div className="page">
      <h1>Категории и курсы</h1>
      <section className="grid two">
        <Card>
          <h2>Категории</h2>
          {state.categories.map((item) => <div className="list-row compact" key={item.id}><strong>{item.name}</strong></div>)}
          <form className="inline-form" onSubmit={submitCategory}>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Новая категория" />
            <Button type="submit">Добавить</Button>
          </form>
        </Card>
        <Card>
          <h2>Модерация курсов</h2>
          {state.courses.map((course) => (
            <div className="list-row" key={course.id}>
              <div>
                <strong>{course.title}</strong>
                <StatusBadge value={course.status} />
              </div>
              <select value={course.status} onChange={(e) => updateState((draft) => updateCourseStatus(draft, course.id, e.target.value as CourseStatus), 'Статус курса изменён')}>
                <option value="published">Опубликован</option>
                <option value="draft">Черновик</option>
                <option value="archived">Архив</option>
              </select>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
