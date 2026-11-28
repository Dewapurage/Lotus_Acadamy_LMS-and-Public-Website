export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface User {
  id: string;
  name: string;
  email: string;
  personalEmail?: string;
  password?: string;
  mustChangePassword?: boolean;
  role: UserRole;
  avatar?: string;
  studentId?: string;
  phone?: string;
  enrolledCourseIds?: string[];
  assignedClassIds?: string[];
  linkedStudentIds?: string[]; // for parent role
  guardianName?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  department?: string;
  nicPassport?: string;
  status: 'active' | 'pending' | 'inactive';
  joinedDate: string;
}

export interface StudentProfile {
  userId: string;
  studentId: string;
  fullName: string;
  callingName: string;
  nicPassport: string;
  dob: string;
  gender: 'female' | 'male' | 'other';
  whatsappPhone: string;
  emergencyPhone: string;
  address: string;
  district: string;
  targetLanguage: string;
  proficiencyLevel: string;
  intakeSchedule: string;
  studyMode: 'in_person' | 'hybrid' | 'online';
  purposeOfStudy: string;
  attendanceRate: number;
  overallGpa: number;
  studyStreakDays: number;
  matriculationCompleted: boolean;
  paymentCleared: boolean;
}

export interface TeacherProfile {
  userId: string;
  title: string;
  fullName: string;
  department: string;
  specialization: string;
  experienceYears: string;
  bodyId: string;
  status: 'active' | 'on_leave';
  assignedLanguages: string[];
}
