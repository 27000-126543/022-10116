import * as XLSX from 'xlsx';
import type { ExamResult, LearningRecord, Certificate, Staff } from '../types';
import { POSITION_LABELS } from '../types';
import { formatDate, formatDateTime, getDurationLabel } from './date';

interface ExportColumn<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => string | number;
}

export const exportToExcel = <T>(
  data: T[],
  columns: ExportColumn<T>[],
  fileName: string,
  sheetName: string = 'Sheet1'
) => {
  const exportData = data.map(row => {
    const exportRow: Record<string, string | number> = {};
    columns.forEach(col => {
      exportRow[col.label] = col.render ? col.render(row) : String(row[col.key as keyof T] ?? '');
    });
    return exportRow;
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  worksheet['!cols'] = columns.map(() => ({ wch: 15 }));

  XLSX.writeFile(workbook, `${fileName}_${formatDate(new Date())}.xlsx`);
};

export const exportExamResults = (data: ExamResult[]) => {
  const columns: ExportColumn<ExamResult>[] = [
    { key: 'staffName', label: '员工姓名' },
    { key: 'position', label: '岗位', render: (r) => POSITION_LABELS[r.position] },
    { key: 'examTitle', label: '考试名称' },
    { key: 'score', label: '得分' },
    { key: 'passScore', label: '及格线' },
    { key: 'passed', label: '是否通过', render: (r) => r.passed ? '是' : '否' },
    { key: 'attempt', label: '考试次数', render: (r) => `第${r.attempt}次` },
    { key: 'submittedAt', label: '提交时间', render: (r) => formatDateTime(r.submittedAt) },
    { key: 'duration', label: '用时', render: (r) => `${r.duration}分钟` },
  ];
  exportToExcel(data, columns, '考试成绩记录', '考试成绩');
};

export const exportLearningRecords = (data: LearningRecord[]) => {
  const columns: ExportColumn<LearningRecord>[] = [
    { key: 'staffName', label: '员工姓名' },
    { key: 'courseName', label: '课程名称' },
    { key: 'signInTime', label: '签到时间', render: (r) => formatDateTime(r.signInTime) },
    { key: 'signOutTime', label: '签退时间', render: (r) => r.signOutTime ? formatDateTime(r.signOutTime) : '-' },
    { key: 'duration', label: '学习时长', render: (r) => getDurationLabel(r.duration) },
    { key: 'completed', label: '是否完成', render: (r) => r.completed ? '是' : '否' },
    { key: 'confirmed', label: '是否确认', render: (r) => r.confirmed ? '是' : '否' },
    { key: 'confirmedAt', label: '确认时间', render: (r) => r.confirmedAt ? formatDateTime(r.confirmedAt) : '-' },
  ];
  exportToExcel(data, columns, '学习记录', '学习记录');
};

export const exportCertificates = (data: Certificate[]) => {
  const columns: ExportColumn<Certificate>[] = [
    { key: 'staffName', label: '持证人' },
    { key: 'position', label: '岗位', render: (r) => POSITION_LABELS[r.position] },
    { key: 'typeLabel', label: '资质类型' },
    { key: 'certificateNo', label: '证件编号' },
    { key: 'issueDate', label: '发证日期', render: (r) => formatDate(r.issueDate) },
    { key: 'expireDate', label: '有效期至', render: (r) => formatDate(r.expireDate) },
    { key: 'issuingAuthority', label: '发证机关' },
    { key: 'status', label: '状态', render: (r) => r.status === 'valid' ? '有效' : r.status === 'expiring' ? '即将到期' : '已过期' },
    { key: 'authorizedProjects', label: '授权项目', render: (r) => r.authorizedProjects.join('、') },
  ];
  exportToExcel(data, columns, '资质证书档案', '资质证书');
};

export const exportStaff = (data: Staff[]) => {
  const columns: ExportColumn<Staff>[] = [
    { key: 'name', label: '姓名' },
    { key: 'position', label: '岗位', render: (r) => POSITION_LABELS[r.position] },
    { key: 'storeName', label: '所属门店' },
    { key: 'phone', label: '联系电话' },
    { key: 'idCard', label: '身份证号' },
    { key: 'hireDate', label: '入职日期', render: (r) => formatDate(r.hireDate) },
    { key: 'status', label: '状态', render: (r) => r.status === 'active' ? '在职' : r.status === 'training' ? '培训中' : '离职' },
  ];
  exportToExcel(data, columns, '人员花名册', '员工信息');
};
