import { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
import {
  Search,
  Filter,
  Plus,
  Eye,
  FileText,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
  X,
  Clock,
  User,
  MapPin,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  AlertOctagon,
  Shield,
  Send,
  CheckSquare,
  XSquare,
  ArrowRight,
  Download,
} from 'lucide-react';
import { cn, POSITION_LABELS, POSITION_COLORS } from '../../types';
import { formatDate } from '../../utils/date';
import type { Inspection, Rectification, ViolationCase } from '../../types';

const inspectionStatusLabels = {
  pending: '待检查',
  'in-progress': '检查中',
  completed: '已完成',
};

const inspectionStatusColors = {
  pending: 'badge-warning',
  'in-progress': 'badge-primary',
  completed: 'badge-success',
};

const rectificationStatusLabels = {
  pending: '待处理',
  'in-progress': '整改中',
  submitted: '待审核',
  approved: '已通过',
  rejected: '已驳回',
};

const rectificationStatusColors = {
  pending: 'badge-neutral',
  'in-progress': 'badge-primary',
  submitted: 'badge-warning',
  approved: 'badge-success',
  rejected: 'badge-danger',
};

const violationTypeLabels = {
  speech: '违规话术',
  operation: '操作违规',
  compliance: '合规问题',
};

const violationTypeColors = {
  speech: 'bg-warning-100 text-warning-700',
  operation: 'bg-danger-100 text-danger-700',
  compliance: 'bg-primary-100 text-primary-700',
};

const severityLabels = {
  low: '低',
  medium: '中',
  high: '高',
};

const severityColors = {
  low: 'bg-success-100 text-success-700',
  medium: 'bg-warning-100 text-warning-700',
  high: 'bg-danger-100 text-danger-700',
};

export default function Inspections() {
  const {
    inspections,
    rectifications,
    violationCases,
    stores,
    staff,
    addRectification,
    updateRectification,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'inspections' | 'violations' | 'rectifications'>('inspections');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStore, setSelectedStore] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [selectedRectification, setSelectedRectification] = useState<Rectification | null>(null);
  const [selectedViolation, setSelectedViolation] = useState<ViolationCase | null>(null);
  const [showCreateRectification, setShowCreateRectification] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewResult, setReviewResult] = useState<'approve' | 'reject'>('approve');
  const [rectificationForm, setRectificationForm] = useState({
    storeId: '',
    storeName: '',
    title: '',
    description: '',
    violationCaseId: '',
    inspectionId: '',
    deadline: '',
  });

  useEffect(() => {
    if (showCreateRectification) {
      if (selectedInspection) {
        setRectificationForm({
          storeId: selectedInspection.storeId,
          storeName: selectedInspection.storeName,
          title: `【${selectedInspection.storeName}】巡检问题整改`,
          description: selectedInspection.issues?.join('\n') || '',
          violationCaseId: '',
          inspectionId: selectedInspection.id,
          deadline: '',
        });
      } else if (selectedViolation && selectedViolation.id) {
        setRectificationForm({
          storeId: '',
          storeName: '',
          title: `【违规整改】${selectedViolation.title}`,
          description: `违规描述：${selectedViolation.description}\n\n正确做法：${selectedViolation.correctPractice}`,
          violationCaseId: selectedViolation.id,
          inspectionId: '',
          deadline: '',
        });
      } else {
        setRectificationForm({
          storeId: '',
          storeName: '',
          title: '',
          description: '',
          violationCaseId: '',
          inspectionId: '',
          deadline: '',
        });
      }
    }
  }, [showCreateRectification, selectedInspection, selectedViolation]);

  const filteredInspections = inspections.filter(i => {
    if (selectedStore !== 'all' && i.storeId !== selectedStore) return false;
    if (selectedStatus !== 'all' && i.status !== selectedStatus) return false;
    if (searchQuery && !i.storeName.includes(searchQuery) && !i.inspectorName.includes(searchQuery)) return false;
    return true;
  });

  const filteredRectifications = rectifications.filter(r => {
    if (selectedStore !== 'all' && r.storeId !== selectedStore) return false;
    if (selectedStatus !== 'all' && r.status !== selectedStatus) return false;
    if (searchQuery && !r.storeName.includes(searchQuery) && !r.title.includes(searchQuery)) return false;
    return true;
  });

  const filteredViolations = violationCases.filter(v => {
    if (selectedType !== 'all' && v.type !== selectedType) return false;
    if (searchQuery && !v.title.includes(searchQuery) && !v.description.includes(searchQuery)) return false;
    return true;
  });

  const stats = [
    { label: '总巡检次数', value: inspections.length, icon: FileText, color: 'stat-card-gradient-blue' },
    { label: '待整改', value: rectifications.filter(r => ['pending', 'in-progress'].includes(r.status)).length, icon: AlertTriangle, color: 'stat-card-gradient-orange' },
    { label: '违规案例', value: violationCases.length, icon: AlertOctagon, color: 'stat-card-gradient-red' },
    { label: '整改完成率', value: `${Math.round(rectifications.filter(r => r.status === 'approved').length / Math.max(rectifications.length, 1) * 100)}%`, icon: CheckCircle, color: 'stat-card-gradient-green' },
  ];

  const handleCreateRectification = () => {
    if (!rectificationForm.storeId || !rectificationForm.title || !rectificationForm.description || !rectificationForm.deadline) return;

    const storeName = stores.find(s => s.id === rectificationForm.storeId)?.name || rectificationForm.storeName;
    
    addRectification({
      storeId: rectificationForm.storeId,
      storeName: storeName,
      title: rectificationForm.title,
      description: rectificationForm.description,
      violationCaseId: rectificationForm.violationCaseId || undefined,
      inspectionId: rectificationForm.inspectionId || undefined,
      deadline: rectificationForm.deadline,
    });

    setShowCreateRectification(false);
    setSelectedInspection(null);
    setSelectedViolation(null);
    setRectificationForm({
      storeId: '',
      storeName: '',
      title: '',
      description: '',
      violationCaseId: '',
      inspectionId: '',
      deadline: '',
    });
  };

  const handleReview = () => {
    if (!selectedRectification) return;
    
    updateRectification(selectedRectification.id, {
      status: reviewResult === 'approve' ? 'approved' : 'rejected',
    });
    
    setShowReviewModal(false);
    setSelectedRectification(null);
    setReviewComment('');
  };

  const getInspectionRectification = (inspectionId: string) => {
    return rectifications.find(r => r.inspectionId === inspectionId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-700">巡检整改</h1>
          <p className="text-sm text-neutral-500 mt-1">
            督导抽查、违规案例库、整改通知书下发与审核闭环
          </p>
        </div>
        <div className="flex gap-3">
          {activeTab === 'violations' && (
            <button
              className="btn btn-primary"
              onClick={() => setSelectedViolation({} as ViolationCase)}
            >
              <Plus size={18} />
              新增违规案例
            </button>
          )}
          {activeTab === 'inspections' && (
            <button
              className="btn btn-primary"
              onClick={() => setSelectedInspection({} as Inspection)}
            >
              <Plus size={18} />
              新建巡检
            </button>
          )}
          {activeTab === 'rectifications' && (
            <button
              className="btn btn-primary"
              onClick={() => setShowCreateRectification(true)}
            >
              <Plus size={18} />
              下发整改
            </button>
          )}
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

      {rectifications.filter(r => r.status === 'pending').length > 0 && (
        <div className="p-4 bg-danger-50 border border-danger-200 rounded-xl flex items-start gap-3">
          <AlertTriangle size={20} className="text-danger-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-medium text-danger-800">待处理整改提醒</p>
            <p className="text-sm text-danger-600 mt-1">
              共有 <span className="font-bold">{rectifications.filter(r => r.status === 'pending').length}</span> 项整改任务待处理，
              请及时督促门店完成整改。
            </p>
          </div>
        </div>
      )}

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex border-b border-neutral-200">
            {[
              { key: 'inspections', label: '巡检记录', icon: FileText },
              { key: 'violations', label: '违规案例库', icon: AlertOctagon },
              { key: 'rectifications', label: '整改管理', icon: Shield },
            ].map(tab => {
              const Icon = tab.icon;
              const pendingCount = tab.key === 'rectifications'
                ? rectifications.filter(r => ['pending', 'submitted'].includes(r.status)).length
                : 0;
              
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={cn(
                    'px-6 py-3 text-sm font-medium transition-colors flex items-center gap-2 border-b-2 -mb-px',
                    activeTab === tab.key
                      ? 'text-primary-600 border-primary-500'
                      : 'text-neutral-500 border-transparent hover:text-neutral-700'
                  )}
                >
                  <Icon size={16} />
                  {tab.label}
                  {pendingCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-danger-500 text-white rounded-full">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex-1 flex items-center gap-3 justify-end">
            <div className="relative min-w-64">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder={activeTab === 'inspections' ? '搜索门店名称或督导姓名...' :
                  activeTab === 'violations' ? '搜索案例标题或内容...' :
                  '搜索门店或整改标题...'}
                className="input pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-neutral-500" />
              {activeTab !== 'violations' && (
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
              )}
              {activeTab === 'violations' && (
                <select
                  className="select w-32"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  <option value="all">全部类型</option>
                  <option value="speech">违规话术</option>
                  <option value="operation">操作违规</option>
                  <option value="compliance">合规问题</option>
                </select>
              )}
              <select
                className="select w-32"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="all">全部状态</option>
                {activeTab === 'inspections' && (
                  <>
                    <option value="pending">待检查</option>
                    <option value="in-progress">检查中</option>
                    <option value="completed">已完成</option>
                  </>
                )}
                {activeTab === 'rectifications' && (
                  <>
                    <option value="pending">待处理</option>
                    <option value="in-progress">整改中</option>
                    <option value="submitted">待审核</option>
                    <option value="approved">已通过</option>
                    <option value="rejected">已驳回</option>
                  </>
                )}
              </select>
            </div>
          </div>
        </div>
      </div>

      {activeTab === 'inspections' && (
        <div className="card overflow-hidden">
          <table className="table">
            <thead>
              <tr>
                <th>门店信息</th>
                <th>督导</th>
                <th>巡检日期</th>
                <th>培训完成率</th>
                <th>考试通过率</th>
                <th>发现问题</th>
                <th>整改状态</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredInspections.map((inspection, index) => {
                const rectification = getInspectionRectification(inspection.id);
                
                return (
                  <tr key={inspection.id} className="animate-slide-up" style={{ animationDelay: `${index * 20}ms` }}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-100 rounded-lg">
                          <MapPin size={20} className="text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-neutral-700">{inspection.storeName}</p>
                          <p className="text-xs text-neutral-400">{stores.find(s => s.id === inspection.storeId)?.region}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-neutral-400" />
                        <span className="text-sm text-neutral-600">{inspection.inspectorName}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-neutral-400" />
                        <span className="text-sm text-neutral-600">{formatDate(inspection.inspectDate)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-neutral-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              inspection.learningCompletionRate >= 80 ? 'bg-success-500' :
                              inspection.learningCompletionRate >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                            )}
                            style={{ width: `${inspection.learningCompletionRate}%` }}
                          />
                        </div>
                        <span className={cn(
                          'text-sm font-medium',
                          inspection.learningCompletionRate >= 80 ? 'text-success-600' :
                          inspection.learningCompletionRate >= 60 ? 'text-warning-600' : 'text-danger-600'
                        )}>
                          {inspection.learningCompletionRate}%
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-neutral-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              inspection.examPassRate >= 80 ? 'bg-success-500' :
                              inspection.examPassRate >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                            )}
                            style={{ width: `${inspection.examPassRate}%` }}
                          />
                        </div>
                        <span className={cn(
                          'text-sm font-medium',
                          inspection.examPassRate >= 80 ? 'text-success-600' :
                          inspection.examPassRate >= 60 ? 'text-warning-600' : 'text-danger-600'
                        )}>
                          {inspection.examPassRate}%
                        </span>
                      </div>
                    </td>
                    <td>
                      {inspection.issues.length > 0 ? (
                        <div className="flex items-center gap-1">
                          <AlertTriangle size={14} className="text-warning-500" />
                          <span className="text-sm text-warning-600 font-medium">
                            {inspection.issues.length} 项
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <CheckCircle size={14} className="text-success-500" />
                          <span className="text-sm text-success-600">无问题</span>
                        </div>
                      )}
                    </td>
                    <td>
                      {rectification ? (
                        <span className={cn('badge', rectificationStatusColors[rectification.status])}>
                          {rectificationStatusLabels[rectification.status]}
                        </span>
                      ) : (
                        inspection.issues.length > 0 ? (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => {
                              setSelectedInspection(inspection);
                              setShowCreateRectification(true);
                            }}
                          >
                            <Send size={12} />
                            下发整改
                          </button>
                        ) : (
                          <span className="text-xs text-neutral-400">无需整改</span>
                        )
                      )}
                    </td>
                    <td>
                      <span className={cn('badge', inspectionStatusColors[inspection.status])}>
                        {inspectionStatusLabels[inspection.status]}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => setSelectedInspection(inspection)}
                      >
                        <Eye size={14} />
                        查看详情
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'violations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredViolations.map((violation, index) => (
            <div
              key={violation.id}
              className="card hover:shadow-lg transition-shadow cursor-pointer animate-slide-up"
              style={{ animationDelay: `${index * 30}ms` }}
              onClick={() => setSelectedViolation(violation)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'p-2 rounded-lg',
                    violation.type === 'speech' ? 'bg-warning-100' :
                    violation.type === 'operation' ? 'bg-danger-100' : 'bg-primary-100'
                  )}>
                    {violation.type === 'speech' ? (
                      <MessageSquare size={20} className="text-warning-600" />
                    ) : violation.type === 'operation' ? (
                      <AlertOctagon size={20} className="text-danger-600" />
                    ) : (
                      <Shield size={20} className="text-primary-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-700">{violation.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={cn('tag text-xs', violationTypeColors[violation.type])}>
                        {violationTypeLabels[violation.type]}
                      </span>
                      <span className={cn('tag text-xs', severityColors[violation.severity])}>
                        {severityLabels[violation.severity]}风险
                      </span>
                    </div>
                  </div>
                </div>
                <span className={cn('badge', severityColors[violation.severity])}>
                  {severityLabels[violation.severity]}
                </span>
              </div>
              
              <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
                {violation.description}
              </p>
              
              <div className="pt-3 border-t border-neutral-100">
                <p className="text-xs text-neutral-500 mb-1">正确做法:</p>
                <p className="text-sm text-success-600 line-clamp-2">
                  {violation.correctPractice}
                </p>
              </div>
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-neutral-400">适用岗位:</span>
                  <div className="flex gap-1">
                    {violation.positions.map(pos => (
                      <span key={pos} className={cn('tag text-xs', POSITION_COLORS[pos])}>
                        {POSITION_LABELS[pos]}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-xs text-neutral-400">
                  {formatDate(violation.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'rectifications' && (
        <div className="space-y-4">
          {filteredRectifications.map((rectification, index) => (
            <div
              key={rectification.id}
              className="card animate-slide-up"
              style={{ animationDelay: `${index * 20}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-neutral-700">{rectification.title}</h3>
                    <span className={cn('badge', rectificationStatusColors[rectification.status])}>
                      {rectificationStatusLabels[rectification.status]}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 mb-3">{rectification.description}</p>
                  <div className="flex items-center gap-4 text-xs text-neutral-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {rectification.storeName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      创建于 {formatDate(rectification.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      截止 {formatDate(rectification.deadline)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {rectification.status === 'submitted' && (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        setSelectedRectification(rectification);
                        setShowReviewModal(true);
                      }}
                    >
                      <CheckSquare size={14} />
                      审核
                    </button>
                  )}
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => setSelectedRectification(rectification)}
                  >
                    <Eye size={14} />
                    查看
                  </button>
                </div>
              </div>
              
              {rectification.status === 'in-progress' && (
                <div className="mt-4 pt-4 border-t border-neutral-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-neutral-500">整改进度</span>
                    <span className="text-sm font-medium text-primary-600">60%</span>
                  </div>
                  <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full" style={{ width: '60%' }} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {selectedInspection && !showCreateRectification && (
        <div className="modal-backdrop" onClick={() => setSelectedInspection(null)}>
          <div className="modal-content max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-neutral-700">巡检详情</h2>
                <p className="text-sm text-neutral-500 mt-1">
                  {selectedInspection.storeName} - {formatDate(selectedInspection.inspectDate)}
                </p>
              </div>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setSelectedInspection(null)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">督导</p>
                  <p className="text-lg font-bold text-neutral-700 mt-1">{selectedInspection.inspectorName}</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">巡检日期</p>
                  <p className="text-lg font-bold text-neutral-700 mt-1">{formatDate(selectedInspection.inspectDate)}</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">培训完成率</p>
                  <p className={cn(
                    'text-lg font-bold mt-1',
                    selectedInspection.learningCompletionRate >= 80 ? 'text-success-600' :
                    selectedInspection.learningCompletionRate >= 60 ? 'text-warning-600' : 'text-danger-600'
                  )}>
                    {selectedInspection.learningCompletionRate}%
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">考试通过率</p>
                  <p className={cn(
                    'text-lg font-bold mt-1',
                    selectedInspection.examPassRate >= 80 ? 'text-success-600' :
                    selectedInspection.examPassRate >= 60 ? 'text-warning-600' : 'text-danger-600'
                  )}>
                    {selectedInspection.examPassRate}%
                  </p>
                </div>
              </div>

              {selectedInspection.issues && selectedInspection.issues.length > 0 && (
                <div>
                  <h3 className="font-semibold text-neutral-700 mb-3 flex items-center gap-2">
                    <AlertTriangle size={18} className="text-warning-500" />
                    发现问题 ({selectedInspection.issues.length}项)
                  </h3>
                  <div className="space-y-2">
                    {selectedInspection.issues.map((issue, i) => (
                      <div key={i} className="p-3 bg-warning-50 border border-warning-200 rounded-lg flex items-start gap-2">
                        <AlertOctagon size={16} className="text-warning-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-warning-700">{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-neutral-700">整改时间轴</h3>
                {selectedInspection.issues && selectedInspection.issues.length > 0 && !getInspectionRectification(selectedInspection.id) && (
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => setShowCreateRectification(true)}
                  >
                    <Send size={14} />
                    下发整改通知书
                  </button>
                )}
              </div>

              <div className="relative pl-8">
                <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-neutral-200" />
                <div className="space-y-6">
                  <div className="relative">
                    <div className="absolute -left-5 w-4 h-4 bg-success-500 rounded-full border-4 border-white shadow" />
                    <div className="p-4 bg-success-50 rounded-xl">
                      <p className="font-medium text-success-800">巡检完成</p>
                      <p className="text-sm text-success-600 mt-1">
                        {selectedInspection.inspectorName} 于 {formatDate(selectedInspection.inspectDate)} 完成现场巡检
                      </p>
                    </div>
                  </div>
                  {getInspectionRectification(selectedInspection.id) && (
                    <>
                      <div className="relative">
                        <div className="absolute -left-5 w-4 h-4 bg-primary-500 rounded-full border-4 border-white shadow" />
                        <div className="p-4 bg-primary-50 rounded-xl">
                          <p className="font-medium text-primary-800">下发整改通知书</p>
                          <p className="text-sm text-primary-600 mt-1">
                            已向 {getInspectionRectification(selectedInspection.id)?.storeName} 下发整改通知书，
                            截止日期: {formatDate(getInspectionRectification(selectedInspection.id)?.deadline || '')}
                          </p>
                        </div>
                      </div>
                      {getInspectionRectification(selectedInspection.id)?.status === 'in-progress' && (
                        <div className="relative">
                          <div className="absolute -left-5 w-4 h-4 bg-warning-500 rounded-full border-4 border-white shadow animate-pulseSoft" />
                          <div className="p-4 bg-warning-50 rounded-xl">
                            <p className="font-medium text-warning-800">整改进行中</p>
                            <p className="text-sm text-warning-600 mt-1">门店正在落实整改措施</p>
                          </div>
                        </div>
                      )}
                      {getInspectionRectification(selectedInspection.id)?.status === 'submitted' && (
                        <div className="relative">
                          <div className="absolute -left-5 w-4 h-4 bg-warning-500 rounded-full border-4 border-white shadow animate-pulseSoft" />
                          <div className="p-4 bg-warning-50 rounded-xl">
                            <p className="font-medium text-warning-800">待审核</p>
                            <p className="text-sm text-warning-600 mt-1">门店已提交整改报告，等待总部审核</p>
                          </div>
                        </div>
                      )}
                      {getInspectionRectification(selectedInspection.id)?.status === 'approved' && (
                        <div className="relative">
                          <div className="absolute -left-5 w-4 h-4 bg-success-500 rounded-full border-4 border-white shadow" />
                          <div className="p-4 bg-success-50 rounded-xl">
                            <p className="font-medium text-success-800">整改通过</p>
                            <p className="text-sm text-success-600 mt-1">整改报告审核通过，本次巡检闭环完成</p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedInspection(null)}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedViolation && (
        <div className="modal-backdrop" onClick={() => setSelectedViolation(null)}>
          <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  'p-3 rounded-xl',
                  selectedViolation.type === 'speech' ? 'bg-warning-100' :
                  selectedViolation.type === 'operation' ? 'bg-danger-100' : 'bg-primary-100'
                )}>
                  {selectedViolation.type === 'speech' ? (
                    <MessageSquare size={28} className="text-warning-600" />
                  ) : selectedViolation.type === 'operation' ? (
                    <AlertOctagon size={28} className="text-danger-600" />
                  ) : (
                    <Shield size={28} className="text-primary-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-neutral-700">{selectedViolation.title}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn('badge', violationTypeColors[selectedViolation.type])}>
                      {violationTypeLabels[selectedViolation.type]}
                    </span>
                    <span className={cn('badge', severityColors[selectedViolation.severity])}>
                      {severityLabels[selectedViolation.severity]}风险
                    </span>
                  </div>
                </div>
              </div>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setSelectedViolation(null)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
              <div className="p-5 bg-danger-50 border border-danger-200 rounded-xl">
                <h3 className="font-semibold text-danger-800 mb-2 flex items-center gap-2">
                  <AlertOctagon size={18} />
                  违规描述
                </h3>
                <p className="text-sm text-danger-700">{selectedViolation.description}</p>
              </div>

              <div className="p-5 bg-success-50 border border-success-200 rounded-xl">
                <h3 className="font-semibold text-success-800 mb-2 flex items-center gap-2">
                  <CheckCircle size={18} />
                  正确做法
                </h3>
                <p className="text-sm text-success-700">{selectedViolation.correctPractice}</p>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-700 mb-3">适用岗位</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedViolation.positions?.map(pos => (
                    <span key={pos} className={cn('tag', POSITION_COLORS[pos])}>
                      {POSITION_LABELS[pos]}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
                <div>
                  <p className="text-sm text-neutral-500">录入时间</p>
                  <p className="font-medium text-neutral-700">{formatDate(selectedViolation.createdAt)}</p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setShowCreateRectification(true);
                    setSelectedViolation(null);
                  }}
                >
                  <Send size={16} />
                  下发整改
                </button>
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedViolation(null)}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedRectification && !showReviewModal && (
        <div className="modal-backdrop" onClick={() => setSelectedRectification(null)}>
          <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-neutral-700">{selectedRectification.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn('badge', rectificationStatusColors[selectedRectification.status])}>
                    {rectificationStatusLabels[selectedRectification.status]}
                  </span>
                  <span className="text-sm text-neutral-500">{selectedRectification.storeName}</span>
                </div>
              </div>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setSelectedRectification(null)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">创建日期</p>
                  <p className="font-medium text-neutral-700">{formatDate(selectedRectification.createdAt)}</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">截止日期</p>
                  <p className="font-medium text-neutral-700">{formatDate(selectedRectification.deadline)}</p>
                </div>
              </div>

              <div className="p-4 bg-danger-50 border border-danger-200 rounded-xl">
                <h3 className="font-semibold text-danger-800 mb-2">整改要求</h3>
                <p className="text-sm text-danger-700">{selectedRectification.description}</p>
              </div>

              {selectedRectification.violationCaseId && (
                <div className="p-4 bg-warning-50 border border-warning-200 rounded-xl">
                  <h3 className="font-semibold text-warning-800 mb-2">关联违规案例</h3>
                  <p className="text-sm text-warning-700">
                    {violationCases.find(v => v.id === selectedRectification.violationCaseId)?.title}
                  </p>
                </div>
              )}

              {selectedRectification.reportContent && (
                <div className="p-4 bg-primary-50 border border-primary-200 rounded-xl">
                  <h3 className="font-semibold text-primary-800 mb-2">整改报告</h3>
                  <p className="text-sm text-primary-700">{selectedRectification.reportContent}</p>
                  {selectedRectification.reportSubmittedAt && (
                    <p className="text-xs text-primary-500 mt-2">
                      提交时间: {formatDate(selectedRectification.reportSubmittedAt)}
                    </p>
                  )}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-neutral-700 mb-3">整改进度时间轴</h3>
                <div className="relative pl-8">
                  <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-neutral-200" />
                  <div className="space-y-6">
                    <div className="relative">
                      <div className="absolute -left-5 w-4 h-4 bg-success-500 rounded-full border-4 border-white shadow" />
                      <div>
                        <p className="font-medium text-neutral-700">整改通知书下发</p>
                        <p className="text-sm text-neutral-500">{formatDate(selectedRectification.createdAt)}</p>
                      </div>
                    </div>
                    {selectedRectification.status !== 'pending' && (
                      <div className="relative">
                        <div className="absolute -left-5 w-4 h-4 bg-primary-500 rounded-full border-4 border-white shadow" />
                        <div>
                          <p className="font-medium text-neutral-700">门店开始整改</p>
                          <p className="text-sm text-neutral-500">门店已接收整改要求，正在落实</p>
                        </div>
                      </div>
                    )}
                    {selectedRectification.reportContent && (
                      <div className="relative">
                        <div className="absolute -left-5 w-4 h-4 bg-warning-500 rounded-full border-4 border-white shadow" />
                        <div>
                          <p className="font-medium text-neutral-700">提交整改报告</p>
                          <p className="text-sm text-neutral-500">{formatDate(selectedRectification.reportSubmittedAt || '')}</p>
                        </div>
                      </div>
                    )}
                    {selectedRectification.status === 'approved' && (
                      <div className="relative">
                        <div className="absolute -left-5 w-4 h-4 bg-success-500 rounded-full border-4 border-white shadow" />
                        <div>
                          <p className="font-medium text-neutral-700">整改通过</p>
                          <p className="text-sm text-neutral-500">总部审核通过，整改闭环完成</p>
                        </div>
                      </div>
                    )}
                    {selectedRectification.status === 'rejected' && (
                      <div className="relative">
                        <div className="absolute -left-5 w-4 h-4 bg-danger-500 rounded-full border-4 border-white shadow" />
                        <div>
                          <p className="font-medium text-neutral-700">整改驳回</p>
                          <p className="text-sm text-neutral-500">请重新落实整改措施后再次提交</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedRectification(null)}
              >
                关闭
              </button>
              {selectedRectification.status === 'submitted' && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowReviewModal(true)}
                >
                  <CheckSquare size={16} />
                  审核整改
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showCreateRectification && (
        <div className="modal-backdrop" onClick={() => setShowCreateRectification(false)}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-700">下发整改通知书</h2>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setShowCreateRectification(false)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {rectificationForm.inspectionId && (
                <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
                  <p className="text-sm text-primary-800 font-medium flex items-center gap-2">
                    <FileText size={16} />
                    已关联巡检: {selectedInspection?.storeName} - {formatDate(selectedInspection?.inspectDate || '')}
                  </p>
                </div>
              )}
              {rectificationForm.violationCaseId && (
                <div className="p-4 bg-warning-50 rounded-xl border border-warning-200">
                  <p className="text-sm text-warning-800 font-medium flex items-center gap-2">
                    <AlertOctagon size={16} />
                    已关联违规案例: {violationCases.find(v => v.id === rectificationForm.violationCaseId)?.title}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  选择门店 <span className="text-danger-500">*</span>
                </label>
                <select
                  className="input"
                  value={rectificationForm.storeId}
                  onChange={(e) => {
                    const store = stores.find(s => s.id === e.target.value);
                    setRectificationForm({
                      ...rectificationForm,
                      storeId: e.target.value,
                      storeName: store?.name || '',
                    });
                  }}
                >
                  <option value="">请选择门店</option>
                  {stores.map(store => (
                    <option key={store.id} value={store.id}>{store.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  整改标题 <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="请输入整改标题"
                  value={rectificationForm.title}
                  onChange={(e) => setRectificationForm({ ...rectificationForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  关联违规案例
                </label>
                <select
                  className="input"
                  value={rectificationForm.violationCaseId}
                  onChange={(e) => setRectificationForm({ ...rectificationForm, violationCaseId: e.target.value })}
                >
                  <option value="">请选择违规案例（可选）</option>
                  {violationCases.map(v => (
                    <option key={v.id} value={v.id}>{v.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  整改要求 <span className="text-danger-500">*</span>
                </label>
                <textarea
                  className="input min-h-[100px]"
                  placeholder="请详细描述整改要求和期望达到的效果"
                  value={rectificationForm.description}
                  onChange={(e) => setRectificationForm({ ...rectificationForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  截止日期 <span className="text-danger-500">*</span>
                </label>
                <input
                  type="date"
                  className="input"
                  value={rectificationForm.deadline}
                  onChange={(e) => setRectificationForm({ ...rectificationForm, deadline: e.target.value })}
                />
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowCreateRectification(false);
                  setSelectedInspection(null);
                  setSelectedViolation(null);
                  setRectificationForm({
                    storeId: '',
                    storeName: '',
                    title: '',
                    description: '',
                    violationCaseId: '',
                    inspectionId: '',
                    deadline: '',
                  });
                }}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreateRectification}
                disabled={!rectificationForm.storeId || !rectificationForm.title || !rectificationForm.description || !rectificationForm.deadline}
              >
                <Send size={16} />
                下发整改
              </button>
            </div>
          </div>
        </div>
      )}

      {showReviewModal && selectedRectification && (
        <div className="modal-backdrop" onClick={() => setShowReviewModal(false)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-700">审核整改报告</h2>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setShowReviewModal(false)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 bg-neutral-50 rounded-xl">
                <p className="text-sm text-neutral-500 mb-1">整改项目</p>
                <p className="font-medium text-neutral-700">{selectedRectification.title}</p>
              </div>

              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="text-sm text-primary-600 mb-1">整改报告内容</p>
                <p className="text-sm text-primary-700">{selectedRectification.reportContent}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  审核结果
                </label>
                <div className="flex gap-3">
                  <label className={cn(
                    'flex-1 flex items-center justify-center gap-2 p-4 border-2 rounded-xl cursor-pointer transition-all',
                    reviewResult === 'approve'
                      ? 'border-success-500 bg-success-50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  )}>
                    <input
                      type="radio"
                      name="reviewResult"
                      className="hidden"
                      checked={reviewResult === 'approve'}
                      onChange={() => setReviewResult('approve')}
                    />
                    <CheckCircle size={20} className={reviewResult === 'approve' ? 'text-success-600' : 'text-neutral-400'} />
                    <span className={cn('font-medium', reviewResult === 'approve' ? 'text-success-700' : 'text-neutral-500')}>
                      通过
                    </span>
                  </label>
                  <label className={cn(
                    'flex-1 flex items-center justify-center gap-2 p-4 border-2 rounded-xl cursor-pointer transition-all',
                    reviewResult === 'reject'
                      ? 'border-danger-500 bg-danger-50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  )}>
                    <input
                      type="radio"
                      name="reviewResult"
                      className="hidden"
                      checked={reviewResult === 'reject'}
                      onChange={() => setReviewResult('reject')}
                    />
                    <XCircle size={20} className={reviewResult === 'reject' ? 'text-danger-600' : 'text-neutral-400'} />
                    <span className={cn('font-medium', reviewResult === 'reject' ? 'text-danger-700' : 'text-neutral-500')}>
                      驳回
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  审核意见
                </label>
                <textarea
                  className="input min-h-[80px]"
                  placeholder="请输入审核意见（可选）"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setShowReviewModal(false)}
              >
                取消
              </button>
              <button
                className={cn('btn', reviewResult === 'approve' ? 'btn-success' : 'btn-danger')}
                onClick={handleReview}
              >
                {reviewResult === 'approve' ? (
                  <><CheckSquare size={16} /> 确认通过</>
                ) : (
                  <><XSquare size={16} /> 确认驳回</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
