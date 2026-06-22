import { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Play,
  FileText,
  Video,
  Presentation,
  FileSpreadsheet,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Edit,
  Trash2,
  Send,
  Eye,
  X,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { cn, POSITION_LABELS, POSITION_COLORS } from '../../types';
import { formatDate, getDurationLabel } from '../../utils/date';
import type { Position, Course } from '../../types';

const courseTypeLabels = {
  'standard': '标准培训',
  'new-project': '新项目培训',
  'compliance': '合规培训',
};

const courseTypeColors = {
  'standard': 'badge-primary',
  'new-project': 'badge-warning',
  'compliance': 'badge-danger',
};

const courseStatusLabels = {
  'draft': '草稿',
  'published': '已发布',
  'expired': '已过期',
};

const courseStatusColors = {
  'draft': 'badge-neutral',
  'published': 'badge-success',
  'expired': 'badge-neutral',
};

const positionOptions: Position[] = ['doctor', 'nurse', 'consultant', 'reception'];

export default function Courses() {
  const { courses, addCourse, publishCourse } = useAppStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'standard' as Course['type'],
    positions: [] as Position[],
    deadline: '',
    duration: 60,
    isMandatory: false,
  });

  const filteredCourses = courses.filter((course) => {
    if (selectedType !== 'all' && course.type !== selectedType) return false;
    if (selectedPosition !== 'all' && !course.positions.includes(selectedPosition as Position)) return false;
    if (searchQuery && !course.title.includes(searchQuery) && !course.description.includes(searchQuery)) return false;
    return true;
  });

  const handleCreateCourse = () => {
    if (!formData.title || formData.positions.length === 0) return;
    
    const isMandatory = formData.type === 'new-project' ? true : formData.isMandatory;
    
    addCourse({
      ...formData,
      isMandatory,
      status: 'draft',
      materials: [],
    });
    setShowCreateModal(false);
    setFormData({
      title: '',
      description: '',
      type: 'standard',
      positions: [],
      deadline: '',
      duration: 60,
      isMandatory: false,
    });
  };

  useEffect(() => {
    if (formData.type === 'new-project') {
      setFormData(prev => ({ ...prev, isMandatory: true }));
    }
  }, [formData.type]);

  const togglePosition = (pos: Position) => {
    setFormData((prev) => ({
      ...prev,
      positions: prev.positions.includes(pos)
        ? prev.positions.filter((p) => p !== pos)
        : [...prev.positions, pos],
    }));
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video size={16} />;
      case 'doc': return <FileText size={16} />;
      case 'ppt': return <Presentation size={16} />;
      case 'pdf': return <FileSpreadsheet size={16} />;
      default: return <FileText size={16} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-700">课程标准</h1>
          <p className="text-sm text-neutral-500 mt-1">
            总部统一培训包管理、分岗派课、新项目强制培训设置
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={18} />
            新建培训包
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="搜索课程名称或描述..."
              className="input pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-neutral-500" />
            <select
              className="select w-32"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">全部类型</option>
              <option value="standard">标准培训</option>
              <option value="new-project">新项目培训</option>
              <option value="compliance">合规培训</option>
            </select>
            <select
              className="select w-32"
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
            >
              <option value="all">全部岗位</option>
              {positionOptions.map((pos) => (
                <option key={pos} value={pos}>{POSITION_LABELS[pos]}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course, index) => (
          <div
            key={course.id}
            className="card card-hover overflow-hidden animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="relative h-32 bg-gradient-to-br from-primary-500 to-primary-600">
              {course.type === 'new-project' && (
                <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 bg-warning-500 text-white text-xs font-medium rounded-md">
                  <Sparkles size={12} />
                  新项目
                </div>
              )}
              {course.isMandatory && (
                <div className="absolute top-3 right-3 px-2 py-1 bg-danger-500 text-white text-xs font-medium rounded-md">
                  强制培训
                </div>
              )}
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <span className={cn('badge', courseStatusColors[course.status])}>
                  {courseStatusLabels[course.status]}
                </span>
                <span className={cn('badge', courseTypeColors[course.type])}>
                  {courseTypeLabels[course.type]}
                </span>
              </div>
            </div>

            <div className="p-5">
              <h3 className="font-semibold text-neutral-700 mb-2 line-clamp-2">
                {course.title}
              </h3>
              <p className="text-sm text-neutral-500 mb-4 line-clamp-2">
                {course.description}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {course.positions.map((pos) => (
                  <span key={pos} className={cn('tag', POSITION_COLORS[pos])}>
                    {POSITION_LABELS[pos]}
                  </span>
                ))}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <Clock size={14} />
                  <span>{getDurationLabel(course.duration)}</span>
                </div>
                {course.deadline && (
                  <div className="flex items-center gap-2 text-sm text-neutral-500">
                    <Calendar size={14} />
                    <span>截止: {formatDate(course.deadline)}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <FileText size={14} />
                  <span>{course.materials.length} 个学习资料</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <Users size={14} />
                  <span>创建于 {formatDate(course.createdAt)}</span>
                </div>
              </div>

              {course.materials.length > 0 && (
                <div className="mb-4 p-3 bg-neutral-50 rounded-lg">
                  <p className="text-xs font-medium text-neutral-600 mb-2">学习资料</p>
                  <div className="space-y-1">
                    {course.materials.slice(0, 3).map((mat) => (
                      <div key={mat.id} className="flex items-center gap-2 text-sm text-neutral-600">
                        {getFileIcon(mat.type)}
                        <span className="truncate">{mat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                {course.status === 'draft' && (
                  <button
                    className="btn btn-success btn-sm flex-1"
                    onClick={() => publishCourse(course.id)}
                  >
                    <Send size={14} />
                    发布
                  </button>
                )}
                {course.status === 'published' && (
                  <button className="btn btn-primary btn-sm flex-1">
                    <Play size={14} />
                    查看详情
                  </button>
                )}
                <div className="relative">
                  <button
                    className="btn btn-secondary btn-sm px-3"
                    onClick={() => setActiveMenu(activeMenu === course.id ? null : course.id)}
                  >
                    <MoreVertical size={16} />
                  </button>
                  {activeMenu === course.id && (
                    <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-dropdown border border-neutral-100 z-10 overflow-hidden">
                      <button className="w-full px-4 py-2 text-left text-sm text-neutral-600 hover:bg-neutral-50 flex items-center gap-2">
                        <Eye size={14} /> 查看
                      </button>
                      <button className="w-full px-4 py-2 text-left text-sm text-neutral-600 hover:bg-neutral-50 flex items-center gap-2">
                        <Edit size={14} /> 编辑
                      </button>
                      <button className="w-full px-4 py-2 text-left text-sm text-danger-600 hover:bg-danger-50 flex items-center gap-2">
                        <Trash2 size={14} /> 删除
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-700">
                新建培训包
              </h2>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[calc(90vh-140px)] overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    培训包类型 <span className="text-danger-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {Object.entries(courseTypeLabels).map(([type, label]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, type: type as Course['type'] })}
                        className={cn(
                          'p-4 rounded-lg border-2 transition-all text-center',
                          formData.type === type
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-neutral-200 hover:border-neutral-300'
                        )}
                      >
                        <p className={cn(
                          'font-medium',
                          formData.type === type ? 'text-primary-700' : 'text-neutral-700'
                        )}>
                          {label}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    培训包名称 <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="请输入培训包名称"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    培训描述
                  </label>
                  <textarea
                    className="input min-h-24 resize-none"
                    placeholder="请输入培训描述..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    适用岗位 <span className="text-danger-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {positionOptions.map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => togglePosition(pos)}
                        className={cn(
                          'px-4 py-2 rounded-lg border-2 transition-all flex items-center gap-2',
                          formData.positions.includes(pos)
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-neutral-200 hover:border-neutral-300'
                        )}
                      >
                        <span className={cn(
                          'w-5 h-5 rounded-full flex items-center justify-center text-xs',
                          formData.positions.includes(pos)
                            ? 'bg-primary-500 text-white'
                            : 'border border-neutral-300'
                        )}>
                          {formData.positions.includes(pos) && <CheckCircle2 size={12} />}
                        </span>
                        <span className={cn(
                          'font-medium',
                          formData.positions.includes(pos) ? 'text-primary-700' : 'text-neutral-700'
                        )}>
                          {POSITION_LABELS[pos]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      培训时长（分钟）
                    </label>
                    <input
                      type="number"
                      className="input"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      截止日期
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    />
                  </div>
                </div>

                {formData.type === 'new-project' && (
                  <div className="p-4 bg-warning-50 rounded-lg border border-warning-200">
                    <div className="flex items-center gap-3">
                      <AlertCircle size={20} className="text-warning-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-warning-800">
                          新项目自动设为强制培训
                        </p>
                        <p className="text-xs text-warning-600">
                          新项目培训将自动推送给所有适用岗位员工，并持续提醒完成
                        </p>
                      </div>
                      <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-success-500">
                        <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                      </div>
                    </div>
                  </div>
                )}

                {formData.type !== 'new-project' && (
                  <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <AlertCircle size={20} className="text-neutral-500" />
                      <div>
                        <p className="text-sm font-medium text-neutral-700">
                          设为强制培训
                        </p>
                        <p className="text-xs text-neutral-500">
                          强制培训将持续提醒员工完成，未完成将计入风险预警
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isMandatory: !formData.isMandatory })}
                      className={cn(
                        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                        formData.isMandatory ? 'bg-primary-500' : 'bg-neutral-300'
                      )}
                    >
                      <span
                        className={cn(
                          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                          formData.isMandatory ? 'translate-x-6' : 'translate-x-1'
                        )}
                      />
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    分岗及格线设置
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {positionOptions.map((pos) => (
                      <div key={pos} className="text-center">
                        <p className="text-xs text-neutral-500 mb-1">{POSITION_LABELS[pos]}</p>
                        <div className="p-3 bg-neutral-50 rounded-lg">
                          <p className="text-xl font-bold text-primary-600">
                            {formData.positions.includes(pos) ? (
                              pos === 'doctor' ? 85 : pos === 'nurse' ? 80 : pos === 'consultant' ? 75 : 70
                            ) : '-'}
                          </p>
                          <p className="text-xs text-neutral-400">分</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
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
                onClick={handleCreateCourse}
                disabled={!formData.title || formData.positions.length === 0}
              >
                创建培训包
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
