import { AppState, Module } from '../types';

const modules: Module[] = [
  {
    id: 'm1',
    title: 'Введение и инструменты',
    materials: [
      { id: 'mat1', title: 'Конспект: обзор курса', content: 'Краткий материал с ключевыми понятиями и ссылками.' },
      { id: 'mat2', title: 'Видео: рабочая среда', content: 'Имитация учебного видео и списка команд.' }
    ],
    assignments: [
      { id: 'asg1', title: 'Практика 1', dueDate: '2026-06-25', description: 'Подготовьте небольшой отчёт по теме модуля.' }
    ],
    tests: [
      {
        id: 'test1',
        title: 'Мини-тест по модулю',
        questions: [
          { id: 'q1', text: 'Что относится к учебному материалу?', type: 'single', options: ['Конспект', 'Оценка', 'Роль'], correctAnswer: 'Конспект' },
          { id: 'q2', text: 'Какие действия обновляют прогресс?', type: 'multiple', options: ['Материал изучен', 'Тест пройден', 'Смена email'], correctAnswer: ['Материал изучен', 'Тест пройден'] },
          { id: 'q3', text: 'Введите слово: курс', type: 'text', correctAnswer: 'курс' }
        ]
      }
    ]
  },
  {
    id: 'm2',
    title: 'Практический блок',
    materials: [
      { id: 'mat3', title: 'Разбор примера', content: 'Пошаговый разбор типовой учебной задачи.' }
    ],
    assignments: [
      { id: 'asg2', title: 'Итоговая практика', dueDate: '2026-07-04', description: 'Выполните задание и отправьте текстовое решение.' }
    ],
    tests: []
  }
];

export const initialState: AppState = {
  users: [
    { id: 'u1', fullName: 'Анна Смирнова', email: 'student@demo.ru', role: 'student', blocked: false },
    { id: 'u2', fullName: 'Илья Кузнецов', email: 'ilya@student.ru', role: 'student', blocked: false },
    { id: 'u3', fullName: 'Мария Орлова', email: 'teacher@demo.ru', role: 'teacher', blocked: false },
    { id: 'u4', fullName: 'Дмитрий Волков', email: 'volkov@edu.ru', role: 'teacher', blocked: false },
    { id: 'u5', fullName: 'Ольга Администратор', email: 'admin@demo.ru', role: 'admin', blocked: false }
  ],
  categories: [
    { id: 'c1', name: 'Программирование' },
    { id: 'c2', name: 'Инженерия ПО' },
    { id: 'c3', name: 'Управление' }
  ],
  courses: [
    { id: 'course-python', title: 'Основы программирования на Python', categoryId: 'c1', teacherId: 'u3', level: 'начальный', description: 'Базовые конструкции языка, функции, коллекции и первые программы.', totalSeats: 25, freeSeats: 12, status: 'published', modules },
    { id: 'course-web', title: 'Веб разработка', categoryId: 'c1', teacherId: 'u3', level: 'средний', description: 'HTML, CSS, React и клиентская логика современных интерфейсов.', totalSeats: 20, freeSeats: 3, status: 'published', modules },
    { id: 'course-db', title: 'Базы данных', categoryId: 'c2', teacherId: 'u4', level: 'начальный', description: 'Проектирование схем, SQL-запросы и основы транзакций.', totalSeats: 18, freeSeats: 0, status: 'published', modules },
    { id: 'course-design', title: 'Проектирование программных систем', categoryId: 'c2', teacherId: 'u4', level: 'продвинутый', description: 'Требования, архитектура, UML и оценка проектных решений.', totalSeats: 16, freeSeats: 9, status: 'published', modules },
    { id: 'course-testing', title: 'Тестирование программного обеспечения', categoryId: 'c2', teacherId: 'u3', level: 'средний', description: 'Тест-кейсы, автоматизация, регрессия и качество продукта.', totalSeats: 22, freeSeats: 7, status: 'published', modules },
    { id: 'course-pm', title: 'Управление IT проектами', categoryId: 'c3', teacherId: 'u4', level: 'начальный', description: 'Планирование, роли, риски, коммуникации и контроль сроков.', totalSeats: 30, freeSeats: 18, status: 'draft', modules }
  ],
  enrollments: [
    { id: 'en1', studentId: 'u1', courseId: 'course-web', enrolledAt: '2026-06-01' },
    { id: 'en2', studentId: 'u2', courseId: 'course-python', enrolledAt: '2026-06-03' }
  ],
  submissions: [
    { id: 'sub1', studentId: 'u1', courseId: 'course-web', assignmentId: 'asg1', answer: 'Готовое решение практики по веб-разработке.', fileName: 'practice.txt', status: 'submitted', submittedAt: '2026-06-12' },
    { id: 'sub2', studentId: 'u2', courseId: 'course-python', assignmentId: 'asg1', answer: 'Ответ проверен преподавателем.', status: 'reviewed', submittedAt: '2026-06-10', grade: 88, comment: 'Хорошая работа, улучшите оформление вывода.' }
  ],
  testResults: [
    { id: 'tr1', studentId: 'u1', courseId: 'course-web', testId: 'test1', score: 67, completedAt: '2026-06-13' }
  ],
  progress: [
    { studentId: 'u1', courseId: 'course-web', completedMaterialIds: ['mat1'], submittedAssignmentIds: ['asg1'], completedTestIds: ['test1'] },
    { studentId: 'u2', courseId: 'course-python', completedMaterialIds: ['mat1', 'mat2'], submittedAssignmentIds: ['asg1'], completedTestIds: [] }
  ],
  notifications: [
    { id: 'n1', userId: 'u1', type: 'deadline', title: 'Срок сдачи близко', message: 'Итоговую практику нужно отправить до 4 июля.', read: false, createdAt: '2026-06-14' },
    { id: 'n2', userId: 'u1', type: 'assignment', title: 'Новое задание', message: 'В курсе «Веб разработка» доступна новая практика.', read: false, createdAt: '2026-06-11' },
    { id: 'n3', userId: 'u2', type: 'review', title: 'Работа проверена', message: 'Оценка за практику: 88. Комментарий: хорошая работа.', read: true, createdAt: '2026-06-12' }
  ],
  activityLog: [
    { id: 'a1', text: 'Анна Смирнова записалась на курс «Веб разработка»', createdAt: '2026-06-01' },
    { id: 'a2', text: 'Преподаватель проверил работу по Python', createdAt: '2026-06-12' }
  ]
};
