import { AppState, Course, CourseStatus } from '../types';
import { addActivity } from './activityService';

interface CreateCourseInput {
  title: string;
  description: string;
  categoryId: string;
  level: Course['level'];
  totalSeats: number;
  status?: CourseStatus;
}

export function getTeacherName(state: AppState, teacherId: string) {
  return state.users.find((user) => user.id === teacherId)?.fullName ?? 'Преподаватель не назначен';
}

export function getCategoryName(state: AppState, categoryId: string) {
  return state.categories.find((category) => category.id === categoryId)?.name ?? 'Без категории';
}

export function getSeatStatus(freeSeats: number) {
  if (freeSeats === 0) return 'мест нет';
  if (freeSeats <= 3) return 'почти заполнен';
  return 'доступен';
}

export function updateCourseInfo(state: AppState, courseId: string, title: string, description: string) {
  const course = state.courses.find((item) => item.id === courseId);
  if (!course) throw new Error('Курс не найден');
  course.title = title;
  course.description = description;
  addActivity(state, `Обновлены название и описание курса «${course.title}»`, course.teacherId);
}

export function updateCourseStatus(state: AppState, courseId: string, status: CourseStatus) {
  const course = state.courses.find((item) => item.id === courseId);
  if (!course) throw new Error('Курс не найден');
  course.status = status;
  addActivity(state, `Статус курса «${course.title}» изменён на «${status}»`);
}

export function createCourse(state: AppState, teacherId: string, input: CreateCourseInput) {
  if (!input.title.trim()) throw new Error('Введите название курса');
  if (!input.description.trim()) throw new Error('Введите описание курса');
  if (input.totalSeats < 1) throw new Error('Количество мест должно быть больше нуля');

  const course: Course = {
    id: `course-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: input.title,
    categoryId: input.categoryId,
    teacherId,
    level: input.level,
    description: input.description,
    totalSeats: input.totalSeats,
    freeSeats: input.totalSeats,
    status: input.status ?? 'draft',
    modules: []
  };

  state.courses.unshift(course);
  addActivity(state, `Создан курс «${course.title}»`, teacherId);
  return course;
}

export function addCategory(state: AppState, name: string) {
  if (!name.trim()) throw new Error('Введите название категории');
  const category = { id: `cat-${Date.now()}-${Math.random().toString(16).slice(2)}`, name: name.trim() };
  state.categories.push(category);
  addActivity(state, `Добавлена категория «${category.name}»`);
  return category;
}

export function addCourseModule(state: AppState, courseId: string, title: string) {
  const course = state.courses.find((item) => item.id === courseId);
  if (!course) throw new Error('Курс не найден');
  if (!title.trim()) throw new Error('Введите название модуля');

  const module = {
    id: `mod-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: title.trim(),
    materials: [],
    assignments: [],
    tests: []
  };
  course.modules.push(module);
  addActivity(state, `В курс «${course.title}» добавлен модуль «${module.title}»`, course.teacherId);
  return module;
}

export function addCourseMaterial(state: AppState, courseId: string, moduleId: string, title: string, content: string) {
  const course = state.courses.find((item) => item.id === courseId);
  const module = course?.modules.find((item) => item.id === moduleId);
  if (!course || !module) throw new Error('Модуль не найден');
  if (!title.trim() || !content.trim()) throw new Error('Заполните название и содержание материала');

  const material = { id: `mat-${Date.now()}-${Math.random().toString(16).slice(2)}`, title: title.trim(), content: content.trim() };
  module.materials.push(material);
  addActivity(state, `В курс «${course.title}» добавлен материал «${material.title}»`, course.teacherId);
  return material;
}

export function addCourseAssignment(
  state: AppState,
  courseId: string,
  moduleId: string,
  title: string,
  dueDate: string,
  description: string
) {
  const course = state.courses.find((item) => item.id === courseId);
  const module = course?.modules.find((item) => item.id === moduleId);
  if (!course || !module) throw new Error('Модуль не найден');
  if (!title.trim() || !dueDate || !description.trim()) throw new Error('Заполните данные задания');

  const assignment = {
    id: `asg-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: title.trim(),
    dueDate,
    description: description.trim()
  };
  module.assignments.push(assignment);
  addActivity(state, `В курс «${course.title}» добавлено задание «${assignment.title}»`, course.teacherId);
  return assignment;
}

export function addCourseTest(state: AppState, courseId: string, moduleId: string, title: string) {
  const course = state.courses.find((item) => item.id === courseId);
  const module = course?.modules.find((item) => item.id === moduleId);
  if (!course || !module) throw new Error('Модуль не найден');
  if (!title.trim()) throw new Error('Введите название теста');

  const test = {
    id: `test-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: title.trim(),
    questions: [
      {
        id: `q-${Date.now()}-1`,
        text: 'Какой элемент относится к учебному курсу?',
        type: 'single' as const,
        options: ['Материал', 'Цвет темы', 'Аватар'],
        correctAnswer: 'Материал'
      },
      {
        id: `q-${Date.now()}-2`,
        text: 'Какие действия влияют на прогресс?',
        type: 'multiple' as const,
        options: ['Изучить материал', 'Отправить задание', 'Открыть меню'],
        correctAnswer: ['Изучить материал', 'Отправить задание']
      },
      {
        id: `q-${Date.now()}-3`,
        text: 'Введите слово: обучение',
        type: 'text' as const,
        correctAnswer: 'обучение'
      }
    ]
  };
  module.tests.push(test);
  addActivity(state, `В курс «${course.title}» добавлен тест «${test.title}»`, course.teacherId);
  return test;
}
