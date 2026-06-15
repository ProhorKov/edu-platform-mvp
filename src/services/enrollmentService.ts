import { AppState, Course, Enrollment } from '../types';
import { addActivity } from './activityService';
import { addNotification } from './notificationService';

export interface EnrollmentEvent {
  studentId: string;
  courseId: string;
  courseTitle: string;
  createdAt: string;
}

export interface EnrollmentObserver {
  update(state: AppState, event: EnrollmentEvent): void;
}

export class NotificationObserver implements EnrollmentObserver {
  update(state: AppState, event: EnrollmentEvent) {
    addNotification(
      state,
      event.studentId,
      'enrollment',
      'Запись на курс выполнена',
      `Вы успешно записались на курс «${event.courseTitle}».`
    );
  }
}

export class AnalyticsObserver implements EnrollmentObserver {
  update(state: AppState, event: EnrollmentEvent) {
    addActivity(state, `Студент записался на курс «${event.courseTitle}»`, event.studentId);
  }
}

const observers: EnrollmentObserver[] = [new NotificationObserver(), new AnalyticsObserver()];

export function getCourseById(state: AppState, courseId: string) {
  return state.courses.find((course) => course.id === courseId);
}

export function hasFreeSlots(course: Course) {
  return course.freeSeats > 0;
}

export function isAlreadyEnrolled(state: AppState, studentId: string, courseId: string) {
  return state.enrollments.some((enrollment) => enrollment.studentId === studentId && enrollment.courseId === courseId);
}

export function updateCourseSeats(course: Course) {
  course.freeSeats = Math.max(0, course.freeSeats - 1);
}

export function createEnrollmentNotification(state: AppState, event: EnrollmentEvent) {
  return addNotification(
    state,
    event.studentId,
    'enrollment',
    'Запись на курс выполнена',
    `Вы успешно записались на курс «${event.courseTitle}».`
  );
}

export function enrollStudent(state: AppState, studentId: string, courseId: string): Enrollment {
  const course = getCourseById(state, courseId);
  if (!course) throw new Error('Курс не найден');
  if (isAlreadyEnrolled(state, studentId, courseId)) throw new Error('Вы уже записаны на этот курс');
  if (!hasFreeSlots(course)) throw new Error('На курсе нет свободных мест');

  const enrollment: Enrollment = {
    id: `en-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    studentId,
    courseId,
    enrolledAt: new Date().toISOString()
  };

  state.enrollments.push(enrollment);
  state.progress.push({ studentId, courseId, completedMaterialIds: [], submittedAssignmentIds: [], completedTestIds: [] });
  updateCourseSeats(course);

  const event: EnrollmentEvent = { studentId, courseId, courseTitle: course.title, createdAt: new Date().toISOString() };
  observers.forEach((observer) => observer.update(state, event));
  return enrollment;
}
