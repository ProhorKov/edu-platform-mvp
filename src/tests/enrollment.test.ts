import { describe, expect, it } from 'vitest';
import { initialState } from '../data/mockData';
import { submitAssignment, reviewSubmission } from '../services/assignmentService';
import { addCourseModule, createCourse } from '../services/courseService';
import { enrollStudent } from '../services/enrollmentService';

function freshState() {
  return structuredClone(initialState);
}

describe('enrollment service', () => {
  it('successfully enrolls a student into a course', () => {
    const state = freshState();
    const before = state.courses.find((course) => course.id === 'course-python')!.freeSeats;
    const enrollment = enrollStudent(state, 'u1', 'course-python');

    expect(enrollment.courseId).toBe('course-python');
    expect(state.courses.find((course) => course.id === 'course-python')!.freeSeats).toBe(before - 1);
    expect(state.progress.some((item) => item.studentId === 'u1' && item.courseId === 'course-python')).toBe(true);
  });

  it('throws an error when student is already enrolled', () => {
    const state = freshState();
    expect(() => enrollStudent(state, 'u1', 'course-web')).toThrow('Вы уже записаны на этот курс');
  });

  it('throws an error when there are no free seats', () => {
    const state = freshState();
    expect(() => enrollStudent(state, 'u1', 'course-db')).toThrow('На курсе нет свободных мест');
  });

  it('creates a notification after successful enrollment', () => {
    const state = freshState();
    enrollStudent(state, 'u1', 'course-python');

    expect(state.notifications.some((item) => item.userId === 'u1' && item.type === 'enrollment')).toBe(true);
    expect(state.activityLog[0].text).toContain('Студент записался');
  });
});

describe('assignment flow', () => {
  it('updates progress after assignment submission', () => {
    const state = freshState();
    submitAssignment(state, 'u1', 'course-web', 'asg2', 'Решение итоговой практики');

    const progress = state.progress.find((item) => item.studentId === 'u1' && item.courseId === 'course-web');
    expect(progress?.submittedAssignmentIds).toContain('asg2');
  });

  it('changes submission status after teacher review', () => {
    const state = freshState();
    const submission = submitAssignment(state, 'u1', 'course-web', 'asg2', 'Решение итоговой практики');
    reviewSubmission(state, submission.id, 95, 'Отлично');

    expect(submission.status).toBe('reviewed');
    expect(submission.grade).toBe(95);
    expect(state.notifications.some((item) => item.userId === 'u1' && item.type === 'review')).toBe(true);
  });

  it('stores uploaded file metadata with a submission', () => {
    const state = freshState();
    const submission = submitAssignment(state, 'u1', 'course-web', 'asg2', 'Решение с файлом', {
      name: 'answer.txt',
      type: 'text/plain',
      size: 42,
      dataUrl: 'data:text/plain;base64,0J/RgNC40LLQtdGC',
      uploadedAt: '2026-06-15T12:00:00.000Z'
    });

    expect(submission.file?.name).toBe('answer.txt');
    expect(state.activityLog[0].text).toContain('файлом');
  });
});

describe('course management', () => {
  it('creates a course and records the change in activity log', () => {
    const state = freshState();
    const course = createCourse(state, 'u3', {
      title: 'Новый курс',
      description: 'Описание нового курса',
      categoryId: 'c1',
      level: 'начальный',
      totalSeats: 12,
      status: 'draft'
    });

    expect(state.courses[0].id).toBe(course.id);
    expect(course.freeSeats).toBe(12);
    expect(state.activityLog[0].text).toContain('Создан курс');
  });

  it('adds a module and records the change in activity log', () => {
    const state = freshState();
    const module = addCourseModule(state, 'course-web', 'Новый модуль');

    expect(state.courses.find((course) => course.id === 'course-web')?.modules).toContainEqual(module);
    expect(state.activityLog[0].text).toContain('добавлен модуль');
  });
});
