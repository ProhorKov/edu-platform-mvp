import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useApp } from '../services/appContext';

export function AdminDashboardPage() {
  const { state } = useApp();
  return (
    <div className="page">
      <h1>Кабинет администратора</h1>
      <section className="grid four">
        <Card><h3>Пользователей</h3><strong className="metric">{state.users.length}</strong></Card>
        <Card><h3>Курсов</h3><strong className="metric">{state.courses.length}</strong></Card>
        <Card><h3>Активных студентов</h3><strong className="metric">{state.users.filter((user) => user.role === 'student' && !user.blocked).length}</strong></Card>
        <Card><h3>Преподавателей</h3><strong className="metric">{state.users.filter((user) => user.role === 'teacher').length}</strong></Card>
      </section>
      <section className="grid four">
        <Link to="/admin/users"><Button>Пользователи</Button></Link>
        <Link to="/admin/users"><Button variant="secondary">Роли</Button></Link>
        <Link to="/admin/catalog"><Button variant="secondary">Категории</Button></Link>
        <Link to="/admin/catalog"><Button variant="ghost">Курсы</Button></Link>
      </section>
      <Card>
        <h2>Последние действия</h2>
        {state.activityLog.slice(0, 6).map((item) => (
          <div className="list-row compact" key={item.id}>
            <strong>{item.text}</strong>
            <span>{new Date(item.createdAt).toLocaleDateString('ru-RU')}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}
