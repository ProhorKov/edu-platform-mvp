import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useApp } from '../services/appContext';
import { registerUser } from '../services/userService';
import { Role } from '../types';

export function RegisterPage() {
  const { updateState, login } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'student' as Exclude<Role, 'guest'> });
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    let created = null;
    try {
      updateState((draft) => {
        created = registerUser(draft, form.fullName, form.email, form.role);
      }, 'Аккаунт успешно создан');
      if (created) login(created);
      navigate(form.role === 'student' ? '/student' : form.role === 'teacher' ? '/teacher' : '/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось зарегистрироваться');
    }
  }

  return (
    <div className="page narrow">
      <h1>Регистрация</h1>
      <Card>
        <form className="form" onSubmit={submit}>
          <label>ФИО<input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Пароль<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          <label>
            Роль
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Exclude<Role, 'guest'> })}>
              <option value="student">Студент</option>
              <option value="teacher">Преподаватель</option>
              <option value="admin">Администратор</option>
            </select>
          </label>
          {error && <p className="error">{error}</p>}
          <Button type="submit">Создать аккаунт и перейти в кабинет</Button>
        </form>
      </Card>
    </div>
  );
}
