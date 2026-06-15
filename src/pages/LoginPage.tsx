import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useApp } from '../services/appContext';

export function LoginPage() {
  const { state, login, setToast } = useApp();
  const navigate = useNavigate();
  const demos = [
    { role: 'student', label: 'Студент', path: '/student' },
    { role: 'teacher', label: 'Преподаватель', path: '/teacher' },
    { role: 'admin', label: 'Администратор', path: '/admin' }
  ];

  return (
    <div className="page narrow">
      <h1>Вход в систему</h1>
      <p className="muted">Выберите готового демо-пользователя для проверки сценариев.</p>
      <div className="grid one">
        {demos.map((demo) => {
          const user = state.users.find((item) => item.role === demo.role && !item.blocked);
          return (
            <Card key={demo.role}>
              <h3>{demo.label}</h3>
              <p>{user?.fullName}</p>
              <Button
                onClick={() => {
                  if (!user) return;
                  login(user);
                  setToast(`Вход выполнен: ${demo.label}`);
                  navigate(demo.path);
                }}
              >
                Войти как {demo.label.toLowerCase()}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
