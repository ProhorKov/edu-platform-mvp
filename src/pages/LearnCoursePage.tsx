import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../services/appContext';
import { submitAssignment } from '../services/assignmentService';
import { markMaterialCompleted } from '../services/learningService';
import { completeTest } from '../services/testService';
import { Assignment, CourseTest, UploadedFile } from '../types';
import { calculateProgress } from '../utils/progress';

const MAX_UPLOAD_SIZE = 2 * 1024 * 1024;

export function LearnCoursePage() {
  const { courseId } = useParams();
  const { state, currentUser, updateState, setToast } = useApp();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [test, setTest] = useState<CourseTest | null>(null);
  const course = state.courses.find((item) => item.id === courseId);
  const progress = state.progress.find((item) => item.studentId === currentUser?.id && item.courseId === courseId);

  if (!course || !currentUser) return <EmptyState title="Курс недоступен" text="Войдите как студент и выберите курс из кабинета." />;
  const selectedCourse = course;
  const student = currentUser;

  function markMaterial(materialId: string) {
    updateState((draft) => markMaterialCompleted(draft, student.id, selectedCourse.id, materialId), 'Материал отмечен как изученный');
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{selectedCourse.title}</h1>
          <p className="muted">Экран прохождения курса студентом.</p>
        </div>
        <ProgressBar value={calculateProgress(selectedCourse, progress)} />
      </div>
      <section className="grid two">
        {selectedCourse.modules.map((module) => (
          <Card key={module.id}>
            <h2>{module.title}</h2>
            <h3>Материалы</h3>
            {module.materials.map((material) => (
              <div className="list-row" key={material.id}>
                <div>
                  <strong>{material.title}</strong>
                  <p>{material.content}</p>
                </div>
                <Button variant="secondary" onClick={() => setToast(`Материал открыт: ${material.title}`)}>Открыть</Button>
                <Button disabled={progress?.completedMaterialIds.includes(material.id)} onClick={() => markMaterial(material.id)}>
                  {progress?.completedMaterialIds.includes(material.id) ? 'Изучен' : 'Изучил'}
                </Button>
              </div>
            ))}
            <h3>Задания</h3>
            {module.assignments.map((item) => (
              <div className="list-row" key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <p>Срок сдачи: {item.dueDate}</p>
                </div>
                <Button onClick={() => setAssignment(item)}>Отправить</Button>
              </div>
            ))}
            <h3>Тесты</h3>
            {module.tests.map((item) => (
              <div className="list-row" key={item.id}>
                <strong>{item.title}</strong>
                <Button onClick={() => setTest(item)}>{progress?.completedTestIds.includes(item.id) ? 'Пройти заново' : 'Пройти тест'}</Button>
              </div>
            ))}
          </Card>
        ))}
      </section>
      {assignment && <AssignmentModal courseId={selectedCourse.id} assignment={assignment} onClose={() => setAssignment(null)} />}
      {test && <TestModal courseId={selectedCourse.id} test={test} onClose={() => setTest(null)} />}
    </div>
  );
}

function AssignmentModal({ courseId, assignment, onClose }: { courseId: string; assignment: Assignment; onClose: () => void }) {
  const { currentUser, updateState } = useApp();
  const [answer, setAnswer] = useState('');
  const [file, setFile] = useState<UploadedFile | undefined>();
  const [error, setError] = useState('');

  async function handleFile(fileList: FileList | null) {
    setError('');
    const selected = fileList?.[0];
    if (!selected) {
      setFile(undefined);
      return;
    }
    if (selected.size > MAX_UPLOAD_SIZE) {
      setError('Для прототипа выберите файл до 2 МБ');
      setFile(undefined);
      return;
    }
    try {
      setFile(await readUploadedFile(selected));
    } catch {
      setError('Не удалось прочитать файл');
      setFile(undefined);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!currentUser) return;
    updateState(
      (draft) => submitAssignment(draft, currentUser.id, courseId, assignment.id, answer, file),
      'Задание отправлено преподавателю'
    );
    onClose();
  }

  return (
    <Modal title={assignment.title} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <p className="muted">Срок сдачи: {assignment.dueDate}</p>
        <label>Текстовый ответ<textarea value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
        <label>Файл<input type="file" onChange={(e) => void handleFile(e.target.files)} /></label>
        {file && <p className="muted">Выбран файл: {file.name} · {(file.size / 1024).toFixed(1)} КБ</p>}
        {error && <p className="error">{error}</p>}
        <Button type="submit">Отправить</Button>
      </form>
    </Modal>
  );
}

function readUploadedFile(file: File): Promise<UploadedFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () =>
      resolve({
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl: String(reader.result),
        uploadedAt: new Date().toISOString()
      });
    reader.readAsDataURL(file);
  });
}

function TestModal({ courseId, test, onClose }: { courseId: string; test: CourseTest; onClose: () => void }) {
  const { currentUser, updateState, setToast } = useApp();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});

  function toggle(questionId: string, option: string) {
    const current = Array.isArray(answers[questionId]) ? (answers[questionId] as string[]) : [];
    setAnswers({ ...answers, [questionId]: current.includes(option) ? current.filter((item) => item !== option) : [...current, option] });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!currentUser) return;
    let score = 0;
    updateState((draft) => {
      score = completeTest(draft, currentUser.id, courseId, test, answers).score;
    }, `Тест завершён: ${score}%`);
    setToast(`Результат теста: ${score}%`);
    onClose();
  }

  return (
    <Modal title={test.title} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        {test.questions.map((question) => (
          <fieldset key={question.id}>
            <legend>{question.text}</legend>
            {question.type === 'text' ? (
              <input onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })} />
            ) : question.options?.map((option) => (
              <label className="option" key={option}>
                <input
                  type={question.type === 'single' ? 'radio' : 'checkbox'}
                  name={question.id}
                  onChange={() => question.type === 'single' ? setAnswers({ ...answers, [question.id]: option }) : toggle(question.id, option)}
                />
                {option}
              </label>
            ))}
          </fieldset>
        ))}
        <Button type="submit">Завершить тест</Button>
      </form>
    </Modal>
  );
}
