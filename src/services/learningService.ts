import { AppState } from '../types';
import { addActivity } from './activityService';

export function markMaterialCompleted(state: AppState, studentId: string, courseId: string, materialId: string) {
  const progress = state.progress.find((item) => item.studentId === studentId && item.courseId === courseId);
  if (!progress) throw new Error('Прогресс по курсу не найден');
  if (!progress.completedMaterialIds.includes(materialId)) {
    progress.completedMaterialIds.push(materialId);
    const course = state.courses.find((item) => item.id === courseId);
    const material = course?.modules.flatMap((module) => module.materials).find((item) => item.id === materialId);
    addActivity(state, `Студент изучил материал «${material?.title ?? materialId}»`, studentId);
  }
}
