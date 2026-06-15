import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../services/appContext';
import { changeUserRole, toggleUserBlock } from '../services/userService';
import { Role } from '../types';

export function AdminUsersPage() {
  const { state, updateState } = useApp();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const users = useMemo(
    () => state.users.filter((user) => {
      const text = `${user.fullName} ${user.email}`.toLowerCase();
      return text.includes(query.toLowerCase()) && (role === 'all' || user.role === role);
    }),
    [state.users, query, role]
  );

  return (
    <div className="page">
      <h1>Управление пользователями</h1>
      <div className="filters">
        <input placeholder="Поиск по ФИО или email" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="all">Все роли</option>
          <option value="student">Студенты</option>
          <option value="teacher">Преподаватели</option>
          <option value="admin">Администраторы</option>
        </select>
      </div>
      <Card>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ФИО</th><th>Email</th><th>Роль</th><th>Статус</th><th>Действия</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(event) => updateState((draft) => changeUserRole(draft, user.id, event.target.value as Exclude<Role, 'guest'>), 'Роль пользователя изменена')}
                    >
                      <option value="student">Студент</option>
                      <option value="teacher">Преподаватель</option>
                      <option value="admin">Администратор</option>
                    </select>
                  </td>
                  <td><StatusBadge value={user.blocked ? 'заблокирован' : 'активен'} /></td>
                  <td>
                    <Button variant={user.blocked ? 'secondary' : 'danger'} onClick={() => updateState((draft) => toggleUserBlock(draft, user.id), 'Статус пользователя изменён')}>
                      {user.blocked ? 'Разблокировать' : 'Заблокировать'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
