import { Course, StudentProgress } from '../types';

export function getCourseWorkload(course: Course) {
  return course.modules.reduce(
    (acc, module) => ({
      materials: acc.materials + module.materials.length,
      assignments: acc.assignments + module.assignments.length,
      tests: acc.tests + module.tests.length
    }),
    { materials: 0, assignments: 0, tests: 0 }
  );
}

export function calculateProgress(course: Course, progress?: StudentProgress) {
  const workload = getCourseWorkload(course);
  const total = workload.materials + workload.assignments + workload.tests;
  if (!progress || total === 0) return 0;

  const done =
    progress.completedMaterialIds.length +
    progress.submittedAssignmentIds.length +
    progress.completedTestIds.length;

  return Math.min(100, Math.round((done / total) * 100));
}

export function average(values: number[]) {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}
