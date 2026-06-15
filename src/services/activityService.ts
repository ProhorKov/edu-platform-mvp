import { AppState } from '../types';

export function addActivity(state: AppState, text: string, actorId?: string) {
  state.activityLog.unshift({
    id: `act-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    actorId,
    createdAt: new Date().toISOString()
  });
}
