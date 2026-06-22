import { useState } from 'react';
import { useAppStore } from '../../store';
import {
  Search,
  Filter,
  Download,
  Eye,
  User as UserIcon,
  Phone,
  MapPin,
  Calendar,
  FileText,
  Award,
  Clock,
  CheckCircle,
  X,
  BookOpen,
  FileCheck,
  Users,
} from 'lucide-react';
import { cn, POSITION_LABELS, POSITION_COLORS, POSITION_PASS_SCORES } from '../../types';
import { formatDate } from '../../utils/date';
import { exportStaff, exportLearningRecords, exportExamResults } from '../../utils/export';
import type { Staff as StaffType, Position } from '../../types';

const statusLabels = {
  'active': '在职',
  'inactive': '离职',
  'training': '培训中',
};

const statusColors = {
  'active': 'badge-success',
  'inactive': 'badge-neutral',
  'training': 'badge-warning',
};

const positionOptions: Position[] = ['doctor', 'nurse', 'consultant', 'reception'];

export default function Staff() {
  const { staff, stores, learningRecords, examResults, certificates, filterStaff } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [selectedStore, setSelectedStore] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'learning' | 'exams' | 'certs'>('info');

  const filteredStaff = staff.filter(s => {
    if (selectedPosition !== 'all' && s.position !== selectedPosition) return false;
    if (selectedStore !== 'all' && s.storeId !== selectedStore) return false;
    if (selectedStatus !== 'all' && s.status !== selectedStatus) return false;
    if (searchQuery && !s.name.includes(searchQuery) && !s.phone.includes(searchQuery)) return false;
    return true;
  });

  const staffLearningRecords = selectedStaff
    ? learningRecords.filter(r => r.staffId === selectedStaff.id)
    : [];

  const staffExamResults = selectedStaff
    ? examResults.filter(r => r.staffId === selectedStaff.id)
    : [];

  const staffCertificates = selectedStaff
    ? certificates.filter(c => c.staffId === selectedStaff.id)
    : [];

  const stats = [
    { label: '总人数', value: staff.length, icon: Users, color: 'stat-card-gradient-blue' },
    { label: '医生', value: staff.filter(s => s.position === 'doctor').length, icon: UserIcon, color: 'stat-card-gradient-green' },
    { label: '护士', value: staff.filter(s => s.position === 'nurse').length, icon: UserIcon, color: 'stat-card-gradient-orange' },
    { label: '培训中', value: staff.filter(s => s.status === 'training').length, icon: Clock, color: 'stat-card-gradient-red' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-700">人员花名册</h1>
          <p className="text-sm text-neutral-500 mt-1">
            员工信息管理、岗位划分、个人学习档案查看
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="btn btn-secondary"
            onClick={() => exportStaff(staff)}
          >
            <Download size={18} />
            导出花名册
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className={cn('stat-card', stat.color)}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-xl">
                  <Icon size={24} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="搜索员工姓名或手机号..."
              className="input pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-neutral-500" />
            <select
              className="select w-32"
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
            >
              <option value="all">全部岗位</option>
              {positionOptions.map(pos => (
                <option key={pos} value={pos}>{POSITION_LABELS[pos]}</option>
              ))}
            </select>
            <select
              className="select w-40"
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
            >
              <option value="all">全部门店</option>
              {stores.map(store => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
            <select
              className="select w-32"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">全部状态</option>
              <option value="active">在职</option>
              <option value="training">培训中</option>
              <option value="inactive">离职</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>员工信息</th>
              <th>岗位</th>
              <th>所属门店</th>
              <th>联系电话</th>
              <th>入职日期</th>
              <th>学习记录</th>
              <th>考试次数</th>
              <th>资质证书</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredStaff.map((s, index) => (
              <tr key={s.id} className="animate-slide-up" style={{ animationDelay: `${index * 20}ms` }}>
                <td>
                  <div className="flex items-center gap-3">
                    <img src={s.avatar} alt="" className="w-10 h-10 rounded-full" />
                    <div>
                      <p className="font-medium text-neutral-700">{s.name}</p>
                      <p className="text-xs text-neutral-400 font-mono">{s.idCard.slice(0, 6)}...</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={cn('tag', POSITION_COLORS[s.position])}>
                    {POSITION_LABELS[s.position]}
                  </span>
                </td>
                <td>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-neutral-400" />
                    <span className="text-sm text-neutral-600">{s.storeName}</span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5">
                    <Phone size={14} className="text-neutral-400" />
                    <span className="text-sm text-neutral-600">{s.phone}</span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-neutral-400" />
                    <span className="text-sm text-neutral-600">{formatDate(s.hireDate)}</span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5">
                    <BookOpen size={14} className="text-primary-500" />
                    <span className="text-sm font-medium text-primary-600">
                      {learningRecords.filter(r => r.staffId === s.id).length} 次
                    </span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5">
                    <FileCheck size={14} className="text-success-500" />
                    <span className="text-sm font-medium text-success-600">
                      {examResults.filter(r => r.staffId === s.id).length} 次
                    </span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5">
                    <Award size={14} className="text-warning-500" />
                    <span className="text-sm font-medium text-warning-600">
                      {certificates.filter(c => c.staffId === s.id).length} 本
                    </span>
                  </div>
                </td>
                <td>
                  <span className={cn('badge', statusColors[s.status])}>
                    {statusLabels[s.status]}
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => {
                      setSelectedStaff(s);
                      setActiveTab('info');
                    }}
                  >
                    <Eye size={14} />
                    查看档案
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedStaff && (
        <div className="modal-backdrop" onClick={() => setSelectedStaff(null)}>
          <div className="modal-content max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img src={selectedStaff.avatar} alt="" className="w-16 h-16 rounded-full" />
                <div>
                  <h2 className="text-xl font-semibold text-neutral-700">{selectedStaff.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn('tag', POSITION_COLORS[selectedStaff.position])}>
                      {POSITION_LABELS[selectedStaff.position]}
                    </span>
                    <span className={cn('badge', statusColors[selectedStaff.status])}>
                      {statusLabels[selectedStaff.status]}
                    </span>
                    <span className="text-sm text-neutral-500">{selectedStaff.storeName}</span>
                  </div>
                </div>
              </div>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setSelectedStaff(null)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="flex border-b border-neutral-100">
              {[
                { key: 'info', label: '基本信息', icon: UserIcon },
                { key: 'learning', label: '学习记录', icon: BookOpen },
                { key: 'exams', label: '考试成绩', icon: FileCheck },
                { key: 'certs', label: '资质证书', icon: Award },
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as any)}
                    className={cn(
                      'px-6 py-4 text-sm font-medium transition-colors flex items-center gap-2 border-b-2 -mb-px',
                      activeTab === tab.key
                        ? 'text-primary-600 border-primary-500'
                        : 'text-neutral-500 border-transparent hover:text-neutral-700'
                    )}
                  >
                    <Icon size={16} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {activeTab === 'info' && (
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">员工编号</p>
                      <p className="font-medium text-neutral-700">{selectedStaff.id}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">身份证号</p>
                      <p className="font-medium text-neutral-700 font-mono">{selectedStaff.idCard}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">联系电话</p>
                      <p className="font-medium text-neutral-700">{selectedStaff.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">所属门店</p>
                      <p className="font-medium text-neutral-700">{selectedStaff.storeName}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">岗位</p>
                      <p className="font-medium text-neutral-700">{POSITION_LABELS[selectedStaff.position]}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">入职日期</p>
                      <p className="font-medium text-neutral-700">{formatDate(selectedStaff.hireDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">岗位及格线</p>
                      <p className="font-medium text-neutral-700">{POSITION_PASS_SCORES[selectedStaff.position]} 分</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500 mb-1">员工状态</p>
                      <span className={cn('badge', statusColors[selectedStaff.status])}>
                        {statusLabels[selectedStaff.status]}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'learning' && (
                <div className="space-y-4">
                  {staffLearningRecords.length === 0 ? (
                    <div className="text-center py-12 text-neutral-400">
                      <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
                      <p>暂无学习记录</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {staffLearningRecords.map(record => (
                        <div key={record.id} className="p-4 bg-neutral-50 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              'p-3 rounded-lg',
                              record.completed ? 'bg-success-100' : 'bg-warning-100'
                            )}>
                              {record.completed ? (
                                <CheckCircle size={24} className="text-success-600" />
                              ) : (
                                <Clock size={24} className="text-warning-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-neutral-700">{record.courseName}</p>
                              <div className="flex items-center gap-4 mt-1 text-xs text-neutral-500">
                                <span>签到: {formatDate(record.signInTime)}</span>
                                <span>时长: {Math.floor(record.duration / 60)}小时{record.duration % 60}分钟</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {record.confirmed ? (
                              <span className="badge badge-success">已签字确认</span>
                            ) : (
                              <span className="badge badge-neutral">待确认</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {staffLearningRecords.length > 0 && (
                    <div className="flex justify-end">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => exportLearningRecords(staffLearningRecords)}
                      >
                        <Download size={14} />
                        导出学习记录
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'exams' && (
                <div className="space-y-4">
                  {staffExamResults.length === 0 ? (
                    <div className="text-center py-12 text-neutral-400">
                      <FileCheck size={48} className="mx-auto mb-4 opacity-50" />
                      <p>暂无考试记录</p>
                    </div>
                  ) : (
                    <div className="card overflow-hidden">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>考试名称</th>
                            <th>得分</th>
                            <th>及格线</th>
                            <th>是否通过</th>
                            <th>考试次数</th>
                            <th>用时</th>
                            <th>提交时间</th>
                          </tr>
                        </thead>
                        <tbody>
                          {staffExamResults.map(result => (
                            <tr key={result.id} className={cn(!result.passed && 'bg-danger-50')}>
                              <td className="font-medium text-neutral-700">{result.examTitle}</td>
                              <td>
                                <span className={cn(
                                  'text-lg font-bold',
                                  result.passed ? 'text-success-600' : 'text-danger-600'
                                )}>
                                  {result.score}
                                </span>
                              </td>
                              <td className="text-neutral-600">{result.passScore}</td>
                              <td>
                                {result.passed ? (
                                  <span className="badge badge-success">通过</span>
                                ) : (
                                  <span className="badge badge-danger">未通过</span>
                                )}
                              </td>
                              <td className="text-neutral-600">第 {result.attempt} 次</td>
                              <td className="text-neutral-600">{result.duration} 分钟</td>
                              <td className="text-neutral-600">{formatDate(result.submittedAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {staffExamResults.length > 0 && (
                    <div className="flex justify-end">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => exportExamResults(staffExamResults)}
                      >
                        <Download size={14} />
                        导出考试成绩
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'certs' && (
                <div className="space-y-4">
                  {staffCertificates.length === 0 ? (
                    <div className="text-center py-12 text-neutral-400">
                      <Award size={48} className="mx-auto mb-4 opacity-50" />
                      <p>暂无资质证书</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      {staffCertificates.map(cert => (
                        <div
                          key={cert.id}
                          className={cn(
                            'p-5 rounded-xl border transition-all',
                            cert.status === 'valid' ? 'bg-success-50 border-success-200' :
                            cert.status === 'expiring' ? 'bg-warning-50 border-warning-200' :
                            'bg-danger-50 border-danger-200'
                          )}
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="p-2 bg-white rounded-lg">
                              <Award size={28} className={cn(
                                cert.status === 'valid' ? 'text-success-600' :
                                cert.status === 'expiring' ? 'text-warning-600' :
                                'text-danger-600'
                              )} />
                            </div>
                            <span className={cn(
                              'badge',
                              cert.status === 'valid' ? 'badge-success' :
                              cert.status === 'expiring' ? 'badge-warning' :
                              'badge-danger'
                            )}>
                              {cert.status === 'valid' ? '有效' : cert.status === 'expiring' ? '即将到期' : '已过期'}
                            </span>
                          </div>
                          <h4 className="font-semibold text-neutral-700 mb-2">{cert.typeLabel}</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-neutral-500">证件编号</span>
                              <span className="font-mono text-neutral-700">{cert.certificateNo}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-500">发证日期</span>
                              <span className="text-neutral-700">{formatDate(cert.issueDate)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-500">有效期至</span>
                              <span className={cn(
                                'font-medium',
                                cert.status === 'expiring' && 'text-warning-600',
                                cert.status === 'expired' && 'text-danger-600'
                              )}>
                                {formatDate(cert.expireDate)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-500">发证机关</span>
                              <span className="text-neutral-700 text-right max-w-[200px]">{cert.issuingAuthority}</span>
                            </div>
                            <div className="pt-2 border-t border-current/10">
                              <p className="text-neutral-500 mb-1">授权项目</p>
                              <div className="flex flex-wrap gap-1">
                                {cert.authorizedProjects.map((project, i) => (
                                  <span key={i} className="tag bg-white text-neutral-600 border border-neutral-200">
                                    {project}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedStaff(null)}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
