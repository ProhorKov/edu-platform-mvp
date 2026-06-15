import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../services/appContext';
import { getCategoryName, getSeatStatus, getTeacherName } from '../services/courseService';
import { enrollStudent, isAlreadyEnrolled } from '../services/enrollmentService';

export function CoursePage() {
  const { courseId } = useParams();
  const { state, currentUser, updateState, setToast } = useApp();
  const navigate = useNavigate();
  const course = state.courses.find((item) => item.id === courseId);

  if (!course) return <EmptyState title="Курс не найден" text="Вернитесь в каталог и выберите доступный курс." />;
  const selectedCourse = course;

  const enrolled = currentUser?.role === 'student' && isAlreadyEnrolled(state, currentUser.id, selectedCourse.id);
  const canEnroll = currentUser?.role === 'student' && !enrolled && selectedCourse.freeSeats > 0;

  function handleEnroll() {
    if (!currentUser) {
      setToast('Сначала войдите как студент');
      navigate('/login');
      return;
    }
    try {
      updateState((draft) => enrollStudent(draft, currentUser.id, selectedCourse.id), 'Вы записаны на курс');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Не удалось записаться');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <StatusBadge value={getSeatStatus(selectedCourse.freeSeats)} />
          <h1>{selectedCourse.title}</h1>
          <p>{selectedCourse.description}</p>
        </div>
        <Button onClick={handleEnroll} disabled={!canEnroll}>
          {enrolled ? 'Вы уже записаны' : selectedCourse.freeSeats === 0 ? 'Мест нет' : 'Записаться на курс'}
        </Button>
      </div>
      <Card>
        <dl className="meta wide">
          <div><dt>Категория</dt><dd>{getCategoryName(state, selectedCourse.categoryId)}</dd></div>
          <div><dt>Преподаватель</dt><dd>{getTeacherName(state, selectedCourse.teacherId)}</dd></div>
          <div><dt>Места</dt><dd>{selectedCourse.freeSeats} свободно из {selectedCourse.totalSeats}</dd></div>
          <div><dt>Уровень</dt><dd>{selectedCourse.level}</dd></div>
        </dl>
      </Card>
      <section className="grid two">
        {selectedCourse.modules.map((module) => (
          <Card key={module.id}>
            <h3>{module.title}</h3>
            <h4>Материалы</h4>
            <ul>{module.materials.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
            <h4>Задания</h4>
            <ul>{module.assignments.map((item) => <li key={item.id}>{item.title} · до {item.dueDate}</li>)}</ul>
            <h4>Тесты</h4>
            <ul>{module.tests.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
          </Card>
        ))}
      </section>
      {enrolled && <Link to={`/learn/${selectedCourse.id}`}><Button>Перейти к обучению</Button></Link>}
    </div>
  );
}
