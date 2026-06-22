export { cn } from '../lib/utils';

export type Position = 'doctor' | 'nurse' | 'consultant' | 'reception';

export const POSITION_PASS_SCORES = {
  doctor: 85,
  nurse: 80,
  consultant: 75,
  reception: 70,
} as const;

export const POSITION_LABELS = {
  doctor: '医生',
  nurse: '护士',
  consultant: '咨询师',
  reception: '前台',
} as const;

export const POSITION_COLORS = {
  doctor: 'bg-primary-100 text-primary-700',
  nurse: 'bg-success-100 text-success-700',
  consultant: 'bg-warning-100 text-warning-700',
  reception: 'bg-neutral-200 text-neutral-700',
} as const;

export const PEAK_HOURS = [
  { start: '09:00', end: '11:00', label: '上午接诊高峰' },
  { start: '14:00', end: '16:00', label: '下午接诊高峰' },
];

export interface Course {
  id: string;
  title: string;
  description: string;
  type: 'standard' | 'new-project' | 'compliance';
  positions: Position[];
  deadline?: string;
  status: 'draft' | 'published' | 'expired';
  duration: number;
  materials: { id: string; name: string; type: 'video' | 'doc' | 'ppt' | 'pdf'; url: string }[];
  createdAt: string;
  createdBy: string;
  isMandatory: boolean;
  examId?: string;
}

export interface Store {
  id: string;
  name: string;
  region: string;
  manager: string;
  managerPhone: string;
  address: string;
  staffCount: number;
  status: 'normal' | 'warning' | 'danger';
}

export interface Staff {
  id: string;
  name: string;
  position: Position;
  storeId: string;
  storeName: string;
  phone: string;
  idCard: string;
  hireDate: string;
  avatar: string;
  status: 'active' | 'inactive' | 'training';
}

export interface Exam {
  id: string;
  title: string;
  courseId: string;
  courseName: string;
  positions: Position[];
  passScores: Record<Position, number>;
  maxAttempts: number;
  duration: number;
  totalScore: number;
  questionCount: number;
  status: 'draft' | 'published' | 'closed';
  createdAt: string;
}

export interface ExamResult {
  id: string;
  staffId: string;
  staffName: string;
  examId: string;
  examTitle: string;
  position: Position;
  score: number;
  passScore: number;
  attempt: number;
  passed: boolean;
  submittedAt: string;
  duration: number;
}

export interface Certificate {
  id: string;
  staffId: string;
  staffName: string;
  position: Position;
  type: string;
  typeLabel: string;
  certificateNo: string;
  issueDate: string;
  expireDate: string;
  issuingAuthority: string;
  imageUrl: string;
  status: 'valid' | 'expiring' | 'expired';
  authorizedProjects: string[];
}

export interface TrainingPlan {
  id: string;
  storeId: string;
  storeName: string;
  courseId: string;
  courseName: string;
  planTime: string;
  endTime: string;
  avoidPeak: boolean;
  trainer: string;
  participantCount: number;
  participants: string[];
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  signInCount: number;
}

export interface LearningRecord {
  id: string;
  staffId: string;
  staffName: string;
  courseId: string;
  courseName: string;
  planId: string;
  signInTime: string;
  signOutTime?: string;
  duration: number;
  completed: boolean;
  confirmed: boolean;
  confirmedAt?: string;
}

export interface Inspection {
  id: string;
  inspectorId: string;
  inspectorName: string;
  storeId: string;
  storeName: string;
  inspectDate: string;
  learningCompletionRate: number;
  examPassRate: number;
  issues: string[];
  status: 'pending' | 'in-progress' | 'completed';
  rectificationId?: string;
}

export interface Rectification {
  id: string;
  inspectionId: string;
  storeId: string;
  storeName: string;
  title: string;
  description: string;
  violationCaseId?: string;
  deadline: string;
  status: 'pending' | 'in-progress' | 'submitted' | 'approved' | 'rejected';
  createdAt: string;
  reportContent?: string;
  reportSubmittedAt?: string;
}

export interface ViolationCase {
  id: string;
  title: string;
  type: 'speech' | 'operation' | 'compliance';
  description: string;
  correctPractice: string;
  severity: 'low' | 'medium' | 'high';
  positions: Position[];
  createdAt: string;
}

export interface RegionStats {
  region: string;
  storeCount: number;
  totalStaff: number;
  learningCompletionRate: number;
  examPassRate: number;
  certificateValidRate: number;
  rank: number;
  trend: 'up' | 'down' | 'stable';
}

export interface RiskAlert {
  id: string;
  storeId: string;
  storeName: string;
  region: string;
  type: 'completion' | 'exam' | 'certificate' | 'rectification';
  level: 'high' | 'medium' | 'low';
  message: string;
  metric: string;
  threshold: number;
  currentValue: number;
  createdAt: string;
}

export interface DashboardStats {
  totalCourses: number;
  totalStaff: number;
  avgCompletionRate: number;
  avgExamPassRate: number;
  pendingExams: number;
  expiringCertificates: number;
  pendingRectifications: number;
  riskStores: number;
}

export type UserRole = 'operation-director' | 'medical-director' | 'area-supervisor';

export const ROLE_LABELS = {
  'operation-director': '运营总监',
  'medical-director': '医务负责人',
  'area-supervisor': '区域督导',
} as const;

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  region?: string;
}
