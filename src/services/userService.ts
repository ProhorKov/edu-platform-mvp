import { AppState, Role, User } from '../types';
import { addActivity } from './activityService';

export function registerUser(state: AppState, fullName: string, email: string, role: Exclude<Role, 'guest'> = 'student') {
  if (!fullName.trim() || !email.trim()) throw new Error('Заполните ФИО и email');
  if (state.users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('Пользователь с таким email уже существует');
  }
  const user: User = {
    id: `u-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    fullName,
    email,
    role,
    blocked: false
  };
  state.users.push(user);
  addActivity(state, `Зарегистрирован пользователь «${user.fullName}»`, user.id);
  return user;
}

export function changeUserRole(state: AppState, userId: string, role: Exclude<Role, 'guest'>) {
  const user = state.users.find((item) => item.id === userId);
  if (!user) throw new Error('Пользователь не найден');
  user.role = role;
  addActivity(state, `Роль пользователя «${user.fullName}» изменена на «${role}»`, user.id);
}

export function toggleUserBlock(state: AppState, userId: string) {
  const user = state.users.find((item) => item.id === userId);
  if (!user) throw new Error('Пользователь не найден');
  user.blocked = !user.blocked;
  addActivity(state, `${user.blocked ? 'Заблокирован' : 'Разблокирован'} пользователь «${user.fullName}»`, user.id);
}
