import { Link } from 'react-router-dom';
import { Bell, BookOpen, ClipboardCheck, LineChart, Shield, UserCog, Users } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export function HomePage() {
  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Онлайн образовательная платформа</p>
          <h1>EduSpace</h1>
          <p>
            Кликабельный MVP для организации обучения: каталог курсов, запись, материалы, задания, тесты,
            прогресс, уведомления и кабинеты по ролям.
          </p>
          <div className="hero-actions">
            <Link to="/login"><Button>Войти</Button></Link>
            <Link to="/register"><Button variant="secondary">Зарегистрироваться</Button></Link>
            <Link to="/catalog"><Button variant="ghost">Открыть каталог</Button></Link>
          </div>
        </div>
        <div className="hero-panel">
          <strong>Демо-сценарии</strong>
          <span>Гость просматривает каталог</span>
          <span>Студент записывается и проходит курс</span>
          <span>Преподаватель проверяет работу</span>
          <span>Администратор управляет пользователями</span>
        </div>
      </section>

      <section className="grid four">
        {[
          ['Единый каталог', BookOpen],
          ['Задания и тесты', ClipboardCheck],
          ['Прогресс обучения', LineChart],
          ['Уведомления', Bell]
        ].map(([title, Icon]) => (
          <Card key={String(title)}>
            <Icon size={24} />
            <h3>{String(title)}</h3>
            <p>Раздел реализован как интерактивная часть MVP.</p>
          </Card>
        ))}
      </section>

      <section className="grid three">
        {[
          ['Студент', Users, 'Запись на курсы, обучение, задания, тесты и прогресс.'],
          ['Преподаватель', UserCog, 'Управление курсами, проверка работ и аналитика.'],
          ['Администратор', Shield, 'Пользователи, роли, категории и модерация курсов.']
        ].map(([title, Icon, text]) => (
          <Card key={String(title)}>
            <Icon size={24} />
            <h3>{String(title)}</h3>
            <p>{String(text)}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
