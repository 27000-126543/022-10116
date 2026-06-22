import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Course,
  Store as StoreType,
  Staff,
  Exam,
  ExamResult,
  Certificate,
  TrainingPlan,
  LearningRecord,
  Inspection,
  Rectification,
  ViolationCase,
  RegionStats,
  RiskAlert,
  DashboardStats,
  User,
  Position,
} from '../types';
import {
  mockCourses,
  mockStores,
  mockStaff,
  mockExams,
  mockExamResults,
  mockCertificates,
  mockTrainingPlans,
  mockLearningRecords,
  mockInspections,
  mockRectifications,
  mockViolationCases,
  mockRegionStats,
  mockRiskAlerts,
  mockDashboardStats,
  mockUser,
} from '../mock';

interface AppState {
  currentUser: User;
  courses: Course[];
  stores: StoreType[];
  staff: Staff[];
  exams: Exam[];
  examResults: ExamResult[];
  certificates: Certificate[];
  trainingPlans: TrainingPlan[];
  learningRecords: LearningRecord[];
  inspections: Inspection[];
  rectifications: Rectification[];
  violationCases: ViolationCase[];
  regionStats: RegionStats[];
  riskAlerts: RiskAlert[];
  dashboardStats: DashboardStats;
  notifications: { id: string; title: string; message: string; read: boolean; createdAt: string }[];
  activeTab: string;
}

interface AppActions {
  setActiveTab: (tab: string) => void;
  addCourse: (course: Omit<Course, 'id' | 'createdAt' | 'createdBy'>) => void;
  publishCourse: (id: string) => void;
  addTrainingPlan: (plan: Omit<TrainingPlan, 'id' | 'signInCount'>) => void;
  addExamResult: (result: Omit<ExamResult, 'id' | 'passed'>) => void;
  updateRectification: (id: string, updates: Partial<Rectification>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  signInForTraining: (planId: string, staffId: string) => void;
  confirmLearning: (recordId: string) => void;
  addInspection: (inspection: Omit<Inspection, 'id'>) => void;
  addRectification: (rectification: Omit<Rectification, 'id' | 'createdAt' | 'status'>) => void;
  addExam: (exam: Omit<Exam, 'id' | 'createdAt'>) => void;
  addCertificate: (certificate: Omit<Certificate, 'id' | 'status'>) => void;
  filterStaff: (filters?: { position?: Position; storeId?: string; status?: string }) => Staff[];
  filterCourses: (filters?: { type?: string; position?: Position; status?: string }) => Course[];
  getStaffById: (id: string) => Staff | undefined;
  getCourseById: (id: string) => Course | undefined;
  getStoreById: (id: string) => StoreType | undefined;
}

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set, get) => ({
      currentUser: mockUser,
      courses: mockCourses,
      stores: mockStores,
      staff: mockStaff,
      exams: mockExams,
      examResults: mockExamResults,
      certificates: mockCertificates,
      trainingPlans: mockTrainingPlans,
      learningRecords: mockLearningRecords,
      inspections: mockInspections,
      rectifications: mockRectifications,
      violationCases: mockViolationCases,
      regionStats: mockRegionStats,
      riskAlerts: mockRiskAlerts,
      dashboardStats: mockDashboardStats,
      notifications: [
        { id: 'n1', title: '新项目培训待发布', message: '超光子嫩肤操作培训包已创建，请审核发布', read: false, createdAt: '2026-06-22 09:30' },
        { id: 'n2', title: '门店培训提醒', message: '广州天河店"热玛吉"培训完成率不足60%', read: false, createdAt: '2026-06-22 09:00' },
        { id: 'n3', title: '资质到期预警', message: '上海徐汇店3名医生资质即将到期', read: false, createdAt: '2026-06-22 08:30' },
      ],
      activeTab: 'dashboard',

      setActiveTab: (tab) => set({ activeTab: tab }),

      addCourse: (course) => {
        const newCourse: Course = {
          ...course,
          id: `c${String(get().courses.length + 1).padStart(3, '0')}`,
          createdAt: new Date().toISOString().split('T')[0],
          createdBy: get().currentUser.name,
        };
        set({ courses: [newCourse, ...get().courses] });
      },

      publishCourse: (id) => {
        set({
          courses: get().courses.map((c) =>
            c.id === id ? { ...c, status: 'published' as const } : c
          ),
        });
      },

      addTrainingPlan: (plan) => {
        const newPlan: TrainingPlan = {
          ...plan,
          id: `tp${String(get().trainingPlans.length + 1).padStart(3, '0')}`,
          signInCount: 0,
        };
        set({ trainingPlans: [...get().trainingPlans, newPlan] });
      },

      addExamResult: (result) => {
        const passScore = result.passScore;
        const newResult: ExamResult = {
          ...result,
          id: `er${String(get().examResults.length + 1).padStart(3, '0')}`,
          passed: result.score >= passScore,
        };
        set({ examResults: [newResult, ...get().examResults] });
      },

      updateRectification: (id, updates) => {
        set({
          rectifications: get().rectifications.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        });
      },

      markNotificationRead: (id) => {
        set({
          notifications: get().notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        });
      },

      markAllNotificationsRead: () => {
        set({
          notifications: get().notifications.map((n) => ({ ...n, read: true })),
        });
      },

      signInForTraining: (planId, staffId) => {
        const plan = get().trainingPlans.find(p => p.id === planId);
        const staff = get().getStaffById(staffId);
        if (!plan || !staff) return;

        const newRecord: LearningRecord = {
          id: `lr${String(get().learningRecords.length + 1).padStart(3, '0')}`,
          staffId,
          staffName: staff.name,
          courseId: plan.courseId,
          courseName: plan.courseName,
          planId,
          signInTime: new Date().toISOString().replace('T', ' ').slice(0, 16),
          duration: 0,
          completed: false,
          confirmed: false,
        };

        set({
          learningRecords: [newRecord, ...get().learningRecords],
          trainingPlans: get().trainingPlans.map(p =>
            p.id === planId ? { ...p, signInCount: p.signInCount + 1 } : p
          ),
        });
      },

      confirmLearning: (recordId) => {
        set({
          learningRecords: get().learningRecords.map(r =>
            r.id === recordId
              ? { ...r, confirmed: true, confirmedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) }
              : r
          ),
        });
      },

      addInspection: (inspection) => {
        const newInspection: Inspection = {
          ...inspection,
          id: `i${String(get().inspections.length + 1).padStart(3, '0')}`,
        };
        set({ inspections: [newInspection, ...get().inspections] });
      },

      addRectification: (rectification) => {
        const newRectification: Rectification = {
          ...rectification,
          id: `r${String(get().rectifications.length + 1).padStart(3, '0')}`,
          status: 'pending',
          createdAt: new Date().toISOString().split('T')[0],
        };
        set({ rectifications: [newRectification, ...get().rectifications] });
      },

      addExam: (exam) => {
        const newExam: Exam = {
          ...exam,
          id: `e${String(get().exams.length + 1).padStart(3, '0')}`,
          createdAt: new Date().toISOString().split('T')[0],
        };
        set({ exams: [newExam, ...get().exams] });
      },

      addCertificate: (certificate) => {
        const newCertificate: Certificate = {
          ...certificate,
          id: `cert${String(get().certificates.length + 1).padStart(3, '0')}`,
          status: 'valid',
        };
        set({ certificates: [newCertificate, ...get().certificates] });
      },

      filterStaff: (filters) => {
        let result = [...get().staff];
        if (filters?.position) {
          result = result.filter(s => s.position === filters.position);
        }
        if (filters?.storeId) {
          result = result.filter(s => s.storeId === filters.storeId);
        }
        if (filters?.status) {
          result = result.filter(s => s.status === filters.status);
        }
        return result;
      },

      filterCourses: (filters) => {
        let result = [...get().courses];
        if (filters?.type) {
          result = result.filter(c => c.type === filters.type);
        }
        if (filters?.position) {
          result = result.filter(c => c.positions.includes(filters.position!));
        }
        if (filters?.status) {
          result = result.filter(c => c.status === filters.status);
        }
        return result;
      },

      getStaffById: (id) => get().staff.find(s => s.id === id),
      getCourseById: (id) => get().courses.find(c => c.id === id),
      getStoreById: (id) => get().stores.find(s => s.id === id),
    }),
    {
      name: 'med-training-storage',
      partialize: (state) => ({
        courses: state.courses,
        exams: state.exams,
        certificates: state.certificates,
        trainingPlans: state.trainingPlans,
        examResults: state.examResults,
        rectifications: state.rectifications,
        inspections: state.inspections,
        learningRecords: state.learningRecords,
        notifications: state.notifications,
      }),
    }
  )
);
