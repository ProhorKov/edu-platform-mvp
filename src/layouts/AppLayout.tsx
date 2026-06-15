import { BookOpen, Bell, GraduationCap, Home, LogOut, Shield, Users, BarChart3 } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Toast } from '../components/Toast';
import { useApp } from '../services/appContext';

const links = [
  { to: '/', label: 'Главная', icon: Home },
  { to: '/catalog', label: 'Каталог', icon: BookOpen },
  { to: '/notifications', label: 'Уведомления', icon: Bell },
  { to: '/progress', label: 'Прогресс', icon: BarChart3 },
  { to: '/teacher', label: 'Преподаватель', icon: GraduationCap },
  { to: '/admin', label: 'Администратор', icon: Shield },
  { to: '/admin/users', label: 'Пользователи', icon: Users }
];

export function AppLayout() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  return (
    <div className="shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span>EduSpace</span>
        </Link>
        <nav className="top-actions">
          {currentUser ? (
            <>
              <span className="user-chip">{currentUser.fullName}</span>
              <button
                className="icon-link"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                aria-label="Выйти"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link className="button button-ghost" to="/login">Войти</Link>
              <Link className="button button-primary" to="/register">Регистрация</Link>
            </>
          )}
        </nav>
      </header>
      <aside className="sidebar">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to}>
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </aside>
      <main className="content">
        <Outlet />
      </main>
      <Toast />
    </div>
  );
}
