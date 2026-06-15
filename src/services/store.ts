import { initialState } from '../data/mockData';
import { AppState, User } from '../types';

const STATE_KEY = 'edu-platform-state-v1';
const USER_KEY = 'edu-platform-user-v1';

export function loadState(): AppState {
  const raw = localStorage.getItem(STATE_KEY);
  return raw ? JSON.parse(raw) : structuredClone(initialState);
}

export function saveState(state: AppState) {
  const raw = localStorage.getItem(STATE_KEY);
  const previous = raw ? (JSON.parse(raw) as AppState) : null;
  const merged = previous ? mergeStates(previous, state) : state;
  localStorage.setItem(STATE_KEY, JSON.stringify(merged));
}

export function resetState() {
  const state = structuredClone(initialState);
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
  return state;
}

export function loadCurrentUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveCurrentUser(user: User | null) {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

function mergeById<T extends { id: string }>(previous: T[], next: T[]) {
  return Array.from(new Map([...previous, ...next].map((item) => [item.id, item])).values());
}

function mergeProgress(previous: AppState['progress'], next: AppState['progress']) {
  return Array.from(
    new Map([...previous, ...next].map((item) => [`${item.studentId}:${item.courseId}`, item])).values()
  );
}

function mergeStates(previous: AppState, next: AppState): AppState {
  return {
    users: mergeById(previous.users, next.users),
    categories: mergeById(previous.categories, next.categories),
    courses: mergeById(previous.courses, next.courses),
    enrollments: mergeById(previous.enrollments, next.enrollments),
    submissions: mergeById(previous.submissions, next.submissions),
    testResults: mergeById(previous.testResults, next.testResults),
    progress: mergeProgress(previous.progress, next.progress),
    notifications: mergeById(previous.notifications, next.notifications).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    activityLog: mergeById(previous.activityLog, next.activityLog).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  };
}
