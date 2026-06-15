import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../services/appContext';
import {
  addCourseAssignment,
  addCourseMaterial,
  addCourseModule,
  addCourseTest,
  updateCourseInfo
} from '../services/courseService';
import { calculateProgress } from '../utils/progress';
import { ProgressBar } from '../components/ProgressBar';

export function TeacherCourseManagePage() {
  const { courseId } = useParams();
  const { state, updateState } = useApp();
  const course = state.courses.find((item) => item.id === courseId);
  const [title, setTitle] = useState(course?.title ?? '');
  const [description, setDescription] = useState(course?.description ?? '');
  const [moduleTitle, setModuleTitle] = useState('');
  const [materialForm, setMaterialForm] = useState({ moduleId: course?.modules[0]?.id ?? '', title: '', content: '' });
  const [assignmentForm, setAssignmentForm] = useState({ moduleId: course?.modules[0]?.id ?? '', title: '', dueDate: '2026-07-10', description: '' });
  const [testForm, setTestForm] = useState({ moduleId: course?.modules[0]?.id ?? '', title: '' });

  if (!course) return <EmptyState title="Курс не найден" text="Выберите курс из кабинета преподавателя." />;
  const selectedCourse = course;

  function submit(event: FormEvent) {
    event.preventDefault();
    updateState((draft) => updateCourseInfo(draft, selectedCourse.id, title, description), 'Описание курса обновлено');
  }

  const students = state.enrollments.filter((item) => item.courseId === selectedCourse.id);
  const activeModuleId = selectedCourse.modules[0]?.id ?? '';

  function submitModule(event: FormEvent) {
    event.preventDefault();
    updateState((draft) => addCourseModule(draft, selectedCourse.id, moduleTitle), 'Модуль добавлен');
    setModuleTitle('');
  }

  function submitMaterial(event: FormEvent) {
    event.preventDefault();
    updateState(
      (draft) => addCourseMaterial(draft, selectedCourse.id, materialForm.moduleId || activeModuleId, materialForm.title, materialForm.content),
      'Материал добавлен'
    );
    setMaterialForm({ moduleId: materialForm.moduleId || activeModuleId, title: '', content: '' });
  }

  function submitAssignment(event: FormEvent) {
    event.preventDefault();
    updateState(
      (draft) =>
        addCourseAssignment(
          draft,
          selectedCourse.id,
          assignmentForm.moduleId || activeModuleId,
          assignmentForm.title,
          assignmentForm.dueDate,
          assignmentForm.description
        ),
      'Задание добавлено'
    );
    setAssignmentForm({ ...assignmentForm, title: '', description: '' });
  }

  function submitTest(event: FormEvent) {
    event.preventDefault();
    updateState(
      (draft) => addCourseTest(draft, selectedCourse.id, testForm.moduleId || activeModuleId, testForm.title),
      'Тест добавлен'
    );
    setTestForm({ ...testForm, title: '' });
  }

  return (
    <div className="page">
      <h1>Управление курсом</h1>
      <Card>
        <form className="form" onSubmit={submit}>
          <label>Название<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label>Описание<textarea value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <Button type="submit">Сохранить</Button>
        </form>
      </Card>
      <section className="grid two">
        <Card>
          <h2>Добавить модуль</h2>
          <form className="form" onSubmit={submitModule}>
            <label>Название модуля<input value={moduleTitle} onChange={(e) => setModuleTitle(e.target.value)} /></label>
            <Button type="submit">Добавить модуль</Button>
          </form>
        </Card>
        <Card>
          <h2>Добавить материал</h2>
          <form className="form" onSubmit={submitMaterial}>
            <ModuleSelect modules={selectedCourse.modules} value={materialForm.moduleId} onChange={(moduleId) => setMaterialForm({ ...materialForm, moduleId })} />
            <label>Название<input value={materialForm.title} onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })} /></label>
            <label>Содержание<textarea value={materialForm.content} onChange={(e) => setMaterialForm({ ...materialForm, content: e.target.value })} /></label>
            <Button type="submit" disabled={!selectedCourse.modules.length}>Добавить материал</Button>
          </form>
        </Card>
        <Card>
          <h2>Добавить задание</h2>
          <form className="form" onSubmit={submitAssignment}>
            <ModuleSelect modules={selectedCourse.modules} value={assignmentForm.moduleId} onChange={(moduleId) => setAssignmentForm({ ...assignmentForm, moduleId })} />
            <label>Название<input value={assignmentForm.title} onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} /></label>
            <label>Срок сдачи<input type="date" value={assignmentForm.dueDate} onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })} /></label>
            <label>Описание<textarea value={assignmentForm.description} onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })} /></label>
            <Button type="submit" disabled={!selectedCourse.modules.length}>Добавить задание</Button>
          </form>
        </Card>
        <Card>
          <h2>Добавить тест</h2>
          <form className="form" onSubmit={submitTest}>
            <ModuleSelect modules={selectedCourse.modules} value={testForm.moduleId} onChange={(moduleId) => setTestForm({ ...testForm, moduleId })} />
            <label>Название<input value={testForm.title} onChange={(e) => setTestForm({ ...testForm, title: e.target.value })} /></label>
            <p className="muted">Будет создан тест из трёх типовых вопросов, который студент сможет пройти.</p>
            <Button type="submit" disabled={!selectedCourse.modules.length}>Добавить тест</Button>
          </form>
        </Card>
      </section>
      <Card>
        <h2>Структура курса</h2>
        {selectedCourse.modules.length === 0 ? (
          <EmptyState title="Модулей пока нет" text="Добавьте первый модуль, затем материалы, задания и тесты." />
        ) : (
          selectedCourse.modules.map((module) => (
            <div className="list-row compact" key={module.id}>
              <strong>{module.title}</strong>
              <span>Материалы: {module.materials.length} · Задания: {module.assignments.length} · Тесты: {module.tests.length}</span>
            </div>
          ))
        )}
      </Card>
      <Card>
        <h2>Студенты и прогресс</h2>
        {students.map((enrollment) => {
          const user = state.users.find((item) => item.id === enrollment.studentId);
          const progress = state.progress.find((item) => item.studentId === enrollment.studentId && item.courseId === selectedCourse.id);
          return (
            <div className="list-row" key={enrollment.id}>
              <strong>{user?.fullName}</strong>
              <ProgressBar value={calculateProgress(selectedCourse, progress)} />
            </div>
          );
        })}
      </Card>
    </div>
  );
}

function ModuleSelect({
  modules,
  value,
  onChange
}: {
  modules: { id: string; title: string }[];
  value: string;
  onChange: (moduleId: string) => void;
}) {
  return (
    <label>
      Модуль
      <select value={value || modules[0]?.id || ''} onChange={(e) => onChange(e.target.value)} disabled={!modules.length}>
        {modules.length === 0 ? <option value="">Сначала добавьте модуль</option> : modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
      </select>
    </label>
  );
}
