export type Role = 'guest' | 'student' | 'teacher' | 'admin';
export type CourseStatus = 'published' | 'draft' | 'archived';
export type AssignmentStatus = 'new' | 'submitted' | 'reviewed';
export type NotificationType = 'enrollment' | 'assignment' | 'deadline' | 'review' | 'system';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Exclude<Role, 'guest'>;
  blocked: boolean;
}

export interface Category {
  id: string;
  name: string;
}

export interface Material {
  id: string;
  title: string;
  content: string;
}

export interface Assignment {
  id: string;
  title: string;
  dueDate: string;
  description: string;
}

export interface TestQuestion {
  id: string;
  text: string;
  type: 'single' | 'multiple' | 'text';
  options?: string[];
  correctAnswer: string | string[];
}

export interface CourseTest {
  id: string;
  title: string;
  questions: TestQuestion[];
}

export interface Module {
  id: string;
  title: string;
  materials: Material[];
  assignments: Assignment[];
  tests: CourseTest[];
}

export interface Course {
  id: string;
  title: string;
  categoryId: string;
  teacherId: string;
  level: 'начальный' | 'средний' | 'продвинутый';
  description: string;
  totalSeats: number;
  freeSeats: number;
  status: CourseStatus;
  modules: Module[];
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

export interface Submission {
  id: string;
  studentId: string;
  courseId: string;
  assignmentId: string;
  answer: string;
  fileName?: string;
  file?: UploadedFile;
  status: AssignmentStatus;
  submittedAt: string;
  grade?: number;
  comment?: string;
}

export interface UploadedFile {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  uploadedAt: string;
}

export interface TestResult {
  id: string;
  studentId: string;
  courseId: string;
  testId: string;
  score: number;
  completedAt: string;
}

export interface StudentProgress {
  studentId: string;
  courseId: string;
  completedMaterialIds: string[];
  submittedAssignmentIds: string[];
  completedTestIds: string[];
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  text: string;
  createdAt: string;
  actorId?: string;
}

export interface AppState {
  users: User[];
  categories: Category[];
  courses: Course[];
  enrollments: Enrollment[];
  submissions: Submission[];
  testResults: TestResult[];
  progress: StudentProgress[];
  notifications: Notification[];
  activityLog: ActivityLog[];
}
