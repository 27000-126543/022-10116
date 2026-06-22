import { useState } from 'react';
import { useAppStore } from '../../store';
import {
  Plus,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle,
  AlertTriangle,
  Eye,
  Download,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Play,
  QrCode,
  FileText,
  X,
  AlertCircle,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { cn, POSITION_LABELS, POSITION_COLORS, PEAK_HOURS } from '../../types';
import { formatDate, formatDateTime, isPeakHour, getPeakHourLabel, getRecommendedTime, getDurationLabel } from '../../utils/date';
import { exportLearningRecords } from '../../utils/export';
import type { TrainingPlan, Position } from '../../types';

const planStatusLabels = {
  'pending': '待开始',
  'in-progress': '进行中',
  'completed': '已完成',
  'cancelled': '已取消',
};

const planStatusColors = {
  'pending': 'badge-warning',
  'in-progress': 'badge-primary',
  'completed': 'badge-success',
  'cancelled': 'badge-neutral',
};

export default function StorePlans() {
  const { trainingPlans, stores, courses, learningRecords, staff, addTrainingPlan, signInForTraining } = useAppStore();
  const [activeTab, setActiveTab] = useState<'calendar' | 'list'>('calendar');
  const [selectedStore, setSelectedStore] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedPlan, setSelectedPlan] = useState<TrainingPlan | null>(null);

  const [formData, setFormData] = useState({
    storeId: '',
    courseId: '',
    planTime: '',
    endTime: '',
    trainer: '',
    participants: [] as string[],
  });

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getPlansForDate = (date: Date) => {
    const dateStr = formatDate(date);
    return trainingPlans.filter(plan => 
      formatDate(plan.planTime) === dateStr &&
      (selectedStore === 'all' || plan.storeId === selectedStore)
    );
  };

  const filteredPlans = trainingPlans.filter(plan =>
    selectedStore === 'all' || plan.storeId === selectedStore
  );

  const storeStaff = formData.storeId 
    ? staff.filter(s => s.storeId === formData.storeId)
    : [];

  const selectedCourse = courses.find(c => c.id === formData.courseId);

  const handleCreatePlan = () => {
    if (!formData.storeId || !formData.courseId || !formData.planTime) return;
    
    const course = courses.find(c => c.id === formData.courseId);
    const store = stores.find(s => s.id === formData.storeId);
    
    if (isPeakHour(formData.planTime)) {
      alert(`所选时间属于${getPeakHourLabel(formData.planTime)}，请避开高峰时段安排培训`);
      return;
    }

    addTrainingPlan({
      storeId: formData.storeId,
      storeName: store?.name || '',
      courseId: formData.courseId,
      courseName: course?.title || '',
      planTime: formData.planTime,
      endTime: formData.endTime,
      avoidPeak: !isPeakHour(formData.planTime),
      trainer: formData.trainer,
      participantCount: formData.participants.length,
      participants: formData.participants,
      status: 'pending',
    });

    setShowCreateModal(false);
    setFormData({
      storeId: '',
      courseId: '',
      planTime: '',
      endTime: '',
      trainer: '',
      participants: [],
    });
  };

  const toggleParticipant = (staffId: string) => {
    setFormData(prev => ({
      ...prev,
      participants: prev.participants.includes(staffId)
        ? prev.participants.filter(id => id !== staffId)
        : [...prev.participants, staffId],
    }));
  };

  const handleQuickSignIn = (planId: string, staffId: string) => {
    signInForTraining(planId, staffId);
  };

  const planLearningRecords = selectedPlan 
    ? learningRecords.filter(r => r.planId === selectedPlan.id)
    : [];

  const days = getDaysInMonth(currentMonth);
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-700">门店计划</h1>
          <p className="text-sm text-neutral-500 mt-1">
            培训排期管理、高峰时段避让、签到记录与进度跟踪
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="btn btn-secondary"
            onClick={() => exportLearningRecords(learningRecords)}
          >
            <Download size={18} />
            导出学习记录
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={18} />
            新建培训计划
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-neutral-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('calendar')}
              className={cn(
                'px-4 py-2 rounded-md text-sm font-medium transition-all',
                activeTab === 'calendar'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              )}
            >
              <Calendar size={16} className="inline mr-2" />
              日历视图
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={cn(
                'px-4 py-2 rounded-md text-sm font-medium transition-all',
                activeTab === 'list'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              )}
            >
              <FileText size={16} className="inline mr-2" />
              列表视图
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Filter size={16} className="text-neutral-500" />
            <select
              className="select w-48"
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
            >
              <option value="all">全部门店</option>
              {stores.map(store => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-4 text-xs text-neutral-500">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-warning-400" />
              待开始
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary-500" />
              进行中
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-success-500" />
              已完成
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-danger-500" />
              高峰时段
            </div>
          </div>
        </div>
      </div>

      {activeTab === 'calendar' && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-neutral-700">
              {currentMonth.getFullYear()}年{currentMonth.getMonth() + 1}月
            </h2>
            <div className="flex items-center gap-2">
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => setCurrentMonth(new Date())}
              >
                今天
              </button>
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {weekDays.map(day => (
              <div key={day} className="text-center text-sm font-medium text-neutral-500 py-3">
                {day}
              </div>
            ))}
            {days.map((date, index) => {
              const isToday = date && formatDate(date) === formatDate(new Date());
              const plans = date ? getPlansForDate(date) : [];
              const isPeakDay = date && PEAK_HOURS.some(() => true);
              
              return (
                <div
                  key={index}
                  className={cn(
                    'min-h-28 p-2 border rounded-lg transition-colors',
                    date ? 'bg-white hover:bg-neutral-50' : 'bg-neutral-50/50 border-transparent',
                    isToday && 'ring-2 ring-primary-500 ring-offset-2',
                    date && plans.length > 0 && 'bg-primary-50/30'
                  )}
                >
                  {date && (
                    <>
                      <div className="flex items-center justify-between mb-2">
                        <span className={cn(
                          'text-sm font-medium',
                          isToday ? 'text-primary-600' : 'text-neutral-700'
                        )}>
                          {date.getDate()}
                        </span>
                        {isPeakDay && (
                          <div className="flex gap-0.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-danger-400" title="上午高峰" />
                            <div className="w-1.5 h-1.5 rounded-full bg-danger-400" title="下午高峰" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        {plans.slice(0, 2).map(plan => (
                          <div
                            key={plan.id}
                            onClick={() => setSelectedPlan(plan)}
                            className={cn(
                              'text-xs p-1.5 rounded-md truncate cursor-pointer transition-colors',
                              plan.status === 'pending' && 'bg-warning-100 text-warning-700 hover:bg-warning-200',
                              plan.status === 'in-progress' && 'bg-primary-100 text-primary-700 hover:bg-primary-200',
                              plan.status === 'completed' && 'bg-success-100 text-success-700 hover:bg-success-200',
                              !plan.avoidPeak && 'ring-1 ring-danger-400'
                            )}
                            title={plan.courseName}
                          >
                            {plan.courseName.length > 8 ? plan.courseName.slice(0, 8) + '...' : plan.courseName}
                          </div>
                        ))}
                        {plans.length > 2 && (
                          <div className="text-xs text-neutral-400 text-center">
                            +{plans.length - 2} 更多
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-danger-50 rounded-lg border border-danger-200">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-danger-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-danger-800">高峰时段提示</p>
                <p className="text-xs text-danger-600 mt-1">
                  请避开每日 {PEAK_HOURS.map(h => `${h.start}-${h.end}(${h.label})`).join('、')} 安排培训，确保不影响正常接诊
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        <div className="card overflow-hidden">
          <table className="table">
            <thead>
              <tr>
                <th>培训课程</th>
                <th>门店</th>
                <th>培训时间</th>
                <th>培训讲师</th>
                <th>参与人数</th>
                <th>签到情况</th>
                <th>避峰安排</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlans.map((plan, index) => (
                <tr key={plan.id} className="animate-slide-up" style={{ animationDelay: `${index * 30}ms` }}>
                  <td>
                    <div>
                      <p className="font-medium text-neutral-700">{plan.courseName}</p>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-neutral-400" />
                      <span className="text-sm text-neutral-600">{plan.storeName}</span>
                    </div>
                  </td>
                  <td>
                    <div>
                      <p className="text-sm text-neutral-700">{formatDateTime(plan.planTime)}</p>
                      <p className="text-xs text-neutral-400">时长: {getDurationLabel(
                        (new Date(plan.endTime).getTime() - new Date(plan.planTime).getTime()) / 60000 || 60
                      )}</p>
                    </div>
                  </td>
                  <td className="text-sm text-neutral-600">{plan.trainer || '-'}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-neutral-400" />
                      <span className="text-sm text-neutral-600">{plan.participantCount} 人</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <UserCheck size={14} className="text-neutral-400" />
                      <span className="text-sm text-neutral-600">
                        {plan.signInCount}/{plan.participantCount}
                      </span>
                      <div className="w-16">
                        <div className="progress-bar">
                          <div
                            className="progress-bar-fill bg-primary-500"
                            style={{ width: `${plan.participantCount > 0 ? (plan.signInCount / plan.participantCount) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {plan.avoidPeak ? (
                      <span className="badge badge-success flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        已避峰
                      </span>
                    ) : (
                      <span className="badge badge-danger flex items-center gap-1">
                        <AlertTriangle size={12} />
                        高峰时段
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={cn('badge', planStatusColors[plan.status])}>
                      {planStatusLabels[plan.status]}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => setSelectedPlan(plan)}
                      >
                        <Eye size={14} />
                        详情
                      </button>
                      {plan.status === 'pending' && (
                        <button className="btn btn-sm btn-primary">
                          <QrCode size={14} />
                          签到码
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-700">新建培训计划</h2>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[calc(90vh-140px)] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    选择门店 <span className="text-danger-500">*</span>
                  </label>
                  <select
                    className="select"
                    value={formData.storeId}
                    onChange={(e) => setFormData({ ...formData, storeId: e.target.value, participants: [] })}
                  >
                    <option value="">请选择门店</option>
                    {stores.map(store => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    培训课程 <span className="text-danger-500">*</span>
                  </label>
                  <select
                    className="select"
                    value={formData.courseId}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  >
                    <option value="">请选择课程</option>
                    {courses.filter(c => c.status === 'published').map(course => (
                      <option key={course.id} value={course.id}>{course.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedCourse && (
                <div className="p-4 bg-primary-50 rounded-lg">
                  <p className="text-sm font-medium text-primary-700 mb-1">{selectedCourse.title}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCourse.positions.map((pos) => (
                      <span key={pos} className={cn('tag', POSITION_COLORS[pos])}>
                        {POSITION_LABELS[pos]}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    开始时间 <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    className={cn(
                      'input',
                      formData.planTime && isPeakHour(formData.planTime) && 'input-error'
                    )}
                    value={formData.planTime}
                    onChange={(e) => setFormData({ ...formData, planTime: e.target.value })}
                  />
                  {formData.planTime && isPeakHour(formData.planTime) && (
                    <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {getPeakHourLabel(formData.planTime)}，请选择其他时段
                    </p>
                  )}
                  {formData.planTime && !isPeakHour(formData.planTime) && (
                    <p className="text-xs text-success-600 mt-1 flex items-center gap-1">
                      <CheckCircle size={12} />
                      非高峰时段，可安排培训
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    结束时间
                  </label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  />
                </div>
              </div>

              {formData.planTime && (
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-sm font-medium text-neutral-700 mb-2">推荐时段</p>
                  <div className="flex flex-wrap gap-2">
                    {getRecommendedTime(formData.planTime).map((time, i) => (
                      <button
                        key={i}
                        type="button"
                        className="px-3 py-1.5 text-sm bg-white border border-neutral-200 rounded-lg hover:border-primary-500 hover:text-primary-600 transition-colors"
                        onClick={() => setFormData({ ...formData, planTime: time.value })}
                      >
                        <Clock size={12} className="inline mr-1" />
                        {time.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  培训讲师
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="请输入培训讲师姓名"
                  value={formData.trainer}
                  onChange={(e) => setFormData({ ...formData, trainer: e.target.value })}
                />
              </div>

              {formData.storeId && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    参训人员
                  </label>
                  <div className="border border-neutral-200 rounded-lg max-h-60 overflow-y-auto">
                    {storeStaff.length === 0 ? (
                      <div className="p-8 text-center text-neutral-400">该门店暂无员工</div>
                    ) : (
                      storeStaff.map((s) => {
                        const isAvailable = !selectedCourse || selectedCourse.positions.includes(s.position);
                        return (
                          <div
                            key={s.id}
                            className={cn(
                              'flex items-center gap-3 p-3 border-b border-neutral-100 last:border-0 transition-colors',
                              formData.participants.includes(s.id) ? 'bg-primary-50' : 'hover:bg-neutral-50',
                              !isAvailable && 'opacity-50'
                            )}
                          >
                            <input
                              type="checkbox"
                              id={s.id}
                              checked={formData.participants.includes(s.id)}
                              onChange={() => toggleParticipant(s.id)}
                              disabled={!isAvailable}
                              className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                            />
                            <img src={s.avatar} alt="" className="w-8 h-8 rounded-full" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-neutral-700">{s.name}</p>
                              <div className="flex items-center gap-2">
                                <span className={cn('tag text-xs', POSITION_COLORS[s.position])}>
                                  {POSITION_LABELS[s.position]}
                                </span>
                                {!isAvailable && (
                                  <span className="text-xs text-neutral-400">课程不适用该岗位</span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 mt-2">
                    已选择 {formData.participants.length} 人
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setShowCreateModal(false)}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreatePlan}
                disabled={!formData.storeId || !formData.courseId || !formData.planTime || isPeakHour(formData.planTime)}
              >
                创建计划
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedPlan && (
        <div className="modal-backdrop" onClick={() => setSelectedPlan(null)}>
          <div className="modal-content max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-neutral-700">{selectedPlan.courseName}</h2>
                <p className="text-sm text-neutral-500 mt-1">{selectedPlan.storeName}</p>
              </div>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setSelectedPlan(null)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[calc(90vh-140px)] overflow-y-auto">
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-xs text-neutral-500 mb-1">培训时间</p>
                  <p className="text-sm font-medium text-neutral-700">{formatDateTime(selectedPlan.planTime)}</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-xs text-neutral-500 mb-1">培训讲师</p>
                  <p className="text-sm font-medium text-neutral-700">{selectedPlan.trainer || '-'}</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-xs text-neutral-500 mb-1">参与人数</p>
                  <p className="text-sm font-medium text-neutral-700">{selectedPlan.participantCount} 人</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-xs text-neutral-500 mb-1">签到进度</p>
                  <p className="text-sm font-medium text-neutral-700">
                    {selectedPlan.signInCount}/{selectedPlan.participantCount}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-neutral-700 mb-3">签到记录</h3>
                <div className="card overflow-hidden">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>员工姓名</th>
                        <th>岗位</th>
                        <th>签到时间</th>
                        <th>学习时长</th>
                        <th>完成状态</th>
                        <th>签字确认</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {planLearningRecords.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-neutral-400">
                            暂无签到记录
                          </td>
                        </tr>
                      ) : (
                        planLearningRecords.map((record, index) => {
                          const s = staff.find(st => st.id === record.staffId);
                          return (
                            <tr key={record.id}>
                              <td>
                                <div className="flex items-center gap-2">
                                  <img src={s?.avatar} alt="" className="w-7 h-7 rounded-full" />
                                  <span className="font-medium text-neutral-700">{record.staffName}</span>
                                </div>
                              </td>
                              <td>
                                {s && <span className={cn('tag', POSITION_COLORS[s.position])}>{POSITION_LABELS[s.position]}</span>}
                              </td>
                              <td className="text-sm text-neutral-600">{formatDateTime(record.signInTime)}</td>
                              <td className="text-sm text-neutral-600">{getDurationLabel(record.duration)}</td>
                              <td>
                                {record.completed ? (
                                  <span className="badge badge-success"><CheckCircle size={12} /> 已完成</span>
                                ) : (
                                  <span className="badge badge-warning"><Clock size={12} /> 学习中</span>
                                )}
                              </td>
                              <td>
                                {record.confirmed ? (
                                  <span className="badge badge-success"><CheckCircle size={12} /> 已确认</span>
                                ) : (
                                  <span className="badge badge-neutral">待确认</span>
                                )}
                              </td>
                              <td>
                                {!record.confirmed && record.completed && (
                                  <button className="btn btn-sm btn-secondary">
                                    补签确认
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedPlan.status === 'pending' && (
                <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <QrCode size={24} className="text-primary-600" />
                      <div>
                        <p className="text-sm font-medium text-primary-700">扫码签到</p>
                        <p className="text-xs text-primary-600">打印或展示二维码供员工扫码签到</p>
                      </div>
                    </div>
                    <button className="btn btn-primary btn-sm">
                      生成签到码
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedPlan(null)}
              >
                关闭
              </button>
              <button
                className="btn btn-primary"
                onClick={() => exportLearningRecords(planLearningRecords)}
              >
                <Download size={16} />
                导出签到记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
