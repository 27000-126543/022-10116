import { useState } from 'react';
import { useAppStore } from '../../store';
import {
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  FileText,
  Clock,
  Users,
  CheckCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  X,
  Award,
  BookOpen,
  Edit,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { cn, POSITION_LABELS, POSITION_COLORS, POSITION_PASS_SCORES } from '../../types';
import { formatDate } from '../../utils/date';
import { exportExamResults } from '../../utils/export';
import type { Exam, ExamResult, Position } from '../../types';

const statusLabels = {
  draft: '草稿',
  published: '已发布',
  closed: '已关闭',
};

const statusColors = {
  draft: 'badge-neutral',
  published: 'badge-success',
  closed: 'badge-neutral',
};

const typeLabels = {
  speech: '违规话术',
  operation: '操作违规',
  compliance: '合规问题',
};

const positionOptions: Position[] = ['doctor', 'nurse', 'consultant', 'reception'];

export default function Exams() {
  const { exams, examResults, staff, courses, addExamResult, addExam } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'exams' | 'results' | 'retake'>('exams');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [scoreForm, setScoreForm] = useState({
    staffId: '',
    score: 0,
    duration: 30,
    attempt: 1,
  });
  const [examForm, setExamForm] = useState({
    title: '',
    courseId: '',
    positions: [] as Position[],
    duration: 60,
    questionCount: 50,
    maxAttempts: 3,
  });

  const filteredExams = exams.filter(e => {
    if (selectedStatus !== 'all' && e.status !== selectedStatus) return false;
    if (selectedPosition !== 'all' && !e.positions.includes(selectedPosition as Position)) return false;
    if (searchQuery && !e.title.includes(searchQuery) && !e.courseName.includes(searchQuery)) return false;
    return true;
  });

  const filteredResults = examResults.filter(r => {
    if (selectedPosition !== 'all' && r.position !== selectedPosition) return false;
    if (searchQuery && !r.staffName.includes(searchQuery) && !r.examTitle.includes(searchQuery)) return false;
    return true;
  });

  const retakeList = examResults.filter(r => !r.passed && r.attempt < 3);

  const selectedExamResults = selectedExam
    ? examResults.filter(r => r.examId === selectedExam.id)
    : [];

  const examStats = [
    { label: '总考试数', value: exams.length, icon: FileText, color: 'stat-card-gradient-blue' },
    { label: '已发布', value: exams.filter(e => e.status === 'published').length, icon: CheckCircle, color: 'stat-card-gradient-green' },
    { label: '待补考', value: retakeList.length, icon: RefreshCw, color: 'stat-card-gradient-orange' },
    { label: '平均通过率', value: `${Math.round(examResults.filter(r => r.passed).length / Math.max(examResults.length, 1) * 100)}%`, icon: Award, color: 'stat-card-gradient-purple' },
  ];

  const handleSubmitScore = () => {
    if (!selectedExam || !scoreForm.staffId || scoreForm.score <= 0) return;
    
    const staffMember = staff.find(s => s.id === scoreForm.staffId);
    if (!staffMember) return;

    const passScore = POSITION_PASS_SCORES[staffMember.position];
    
    addExamResult({
      staffId: staffMember.id,
      staffName: staffMember.name,
      examId: selectedExam.id,
      examTitle: selectedExam.title,
      position: staffMember.position,
      score: scoreForm.score,
      passScore,
      attempt: scoreForm.attempt,
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      duration: scoreForm.duration,
    });

    setShowScoreModal(false);
    setScoreForm({ staffId: '', score: 0, duration: 30, attempt: 1 });
  };

  const handleCreateExam = () => {
    if (!examForm.title || !examForm.courseId || examForm.positions.length === 0) return;
    
    const selectedCourse = courses.find(c => c.id === examForm.courseId);
    if (!selectedCourse) return;

    const passScores: Record<Position, number> = {
      doctor: 85,
      nurse: 80,
      consultant: 75,
      reception: 70,
    };

    addExam({
      title: examForm.title,
      courseId: examForm.courseId,
      courseName: selectedCourse.title,
      positions: examForm.positions,
      passScores,
      duration: examForm.duration,
      questionCount: examForm.questionCount,
      maxAttempts: examForm.maxAttempts,
      totalScore: 100,
      status: 'published',
    });

    setShowCreateModal(false);
    setExamForm({
      title: '',
      courseId: '',
      positions: [],
      duration: 60,
      questionCount: 50,
      maxAttempts: 3,
    });
  };

  const toggleExamPosition = (pos: Position) => {
    setExamForm(prev => ({
      ...prev,
      positions: prev.positions.includes(pos)
        ? prev.positions.filter(p => p !== pos)
        : [...prev.positions, pos],
    }));
  };

  const eligibleStaff = selectedExam
    ? staff.filter(s => selectedExam.positions.includes(s.position))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-700">考试发布</h1>
          <p className="text-sm text-neutral-500 mt-1">
            试卷管理、分岗及格线设置、自动补考机制
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="btn btn-secondary"
            onClick={() => exportExamResults(examResults)}
          >
            <Download size={18} />
            导出成绩
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={18} />
            新建考试
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {examStats.map((stat, index) => {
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
          <div className="flex border-b border-neutral-200">
            {[
              { key: 'exams', label: '考试列表', icon: FileText },
              { key: 'results', label: '成绩查询', icon: Award },
              { key: 'retake', label: '补考名单', icon: RefreshCw },
            ].map(tab => {
              const Icon = tab.icon;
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
                  {tab.key === 'retake' && retakeList.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-danger-500 text-white rounded-full">
                      {retakeList.length}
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
                placeholder={activeTab === 'exams' ? '搜索考试名称或关联课程...' : '搜索员工姓名或考试名称...'}
                className="input pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-neutral-500" />
              {activeTab === 'exams' && (
                <select
                  className="select w-32"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="all">全部状态</option>
                  <option value="draft">草稿</option>
                  <option value="published">已发布</option>
                  <option value="closed">已关闭</option>
                </select>
              )}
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
            </div>
          </div>
        </div>
      </div>

      {activeTab === 'exams' && (
        <div className="card overflow-hidden">
          <table className="table">
            <thead>
              <tr>
                <th>考试名称</th>
                <th>关联课程</th>
                <th>适用岗位</th>
                <th>分岗及格线</th>
                <th>考试时长</th>
                <th>题目数量</th>
                <th>参考人数</th>
                <th>通过率</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredExams.map((exam, index) => {
                const results = examResults.filter(r => r.examId === exam.id);
                const passRate = results.length > 0
                  ? Math.round(results.filter(r => r.passed).length / results.length * 100)
                  : 0;
                
                return (
                  <tr key={exam.id} className="animate-slide-up" style={{ animationDelay: `${index * 20}ms` }}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-100 rounded-lg">
                          <FileText size={20} className="text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-neutral-700">{exam.title}</p>
                          <p className="text-xs text-neutral-400">创建于 {formatDate(exam.createdAt)}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <BookOpen size={14} className="text-neutral-400" />
                        <span className="text-sm text-neutral-600">{exam.courseName}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {exam.positions.map(pos => (
                          <span key={pos} className={cn('tag text-xs', POSITION_COLORS[pos])}>
                            {POSITION_LABELS[pos]}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="space-y-1">
                        {exam.positions.map(pos => (
                          <div key={pos} className="flex items-center justify-between text-xs">
                            <span className="text-neutral-500">{POSITION_LABELS[pos]}</span>
                            <span className="font-medium text-primary-600">{exam.passScores[pos]}分</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="text-neutral-400" />
                        <span className="text-sm text-neutral-600">{exam.duration} 分钟</span>
                      </div>
                    </td>
                    <td className="text-neutral-600">{exam.questionCount} 题</td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Users size={14} className="text-neutral-400" />
                        <span className="text-sm text-neutral-600">{results.length} 人</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-neutral-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all',
                              passRate >= 80 ? 'bg-success-500' : passRate >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                            )}
                            style={{ width: `${passRate}%` }}
                          />
                        </div>
                        <span className={cn(
                          'text-sm font-medium',
                          passRate >= 80 ? 'text-success-600' : passRate >= 60 ? 'text-warning-600' : 'text-danger-600'
                        )}>
                          {passRate}%
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={cn('badge', statusColors[exam.status])}>
                        {statusLabels[exam.status]}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => {
                            setSelectedExam(exam);
                          }}
                        >
                          <Eye size={14} />
                          查看
                        </button>
                        {exam.status === 'published' && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => {
                              setSelectedExam(exam);
                              setShowScoreModal(true);
                            }}
                          >
                            <Plus size={14} />
                            录入成绩
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'results' && (
        <div className="card overflow-hidden">
          <table className="table">
            <thead>
              <tr>
                <th>员工信息</th>
                <th>岗位</th>
                <th>考试名称</th>
                <th>得分</th>
                <th>及格线</th>
                <th>是否通过</th>
                <th>考试次数</th>
                <th>用时</th>
                <th>提交时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((result, index) => (
                <tr key={result.id} className={cn('animate-slide-up', !result.passed && 'bg-danger-50')} style={{ animationDelay: `${index * 20}ms` }}>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={staff.find(s => s.id === result.staffId)?.avatar || ''}
                        alt=""
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <p className="font-medium text-neutral-700">{result.staffName}</p>
                        <p className="text-xs text-neutral-400">{staff.find(s => s.id === result.staffId)?.storeName}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={cn('tag', POSITION_COLORS[result.position])}>
                      {POSITION_LABELS[result.position]}
                    </span>
                  </td>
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
                      <span className="badge badge-success flex items-center gap-1">
                        <CheckCircle size={12} />
                        通过
                      </span>
                    ) : (
                      <span className="badge badge-danger flex items-center gap-1">
                        <XCircle size={12} />
                        未通过
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={cn(
                      'text-sm font-medium',
                      result.attempt >= 3 ? 'text-danger-600' : result.attempt >= 2 ? 'text-warning-600' : 'text-neutral-600'
                    )}>
                      第 {result.attempt} 次
                      {result.attempt >= 3 && !result.passed && ' (最后一次)'}
                    </span>
                  </td>
                  <td className="text-neutral-600">{result.duration} 分钟</td>
                  <td className="text-neutral-600">{formatDate(result.submittedAt)}</td>
                  <td>
                    {!result.passed && result.attempt < 3 && (
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => {
                          const exam = exams.find(e => e.id === result.examId);
                          if (exam) {
                            setSelectedExam(exam);
                            setScoreForm({
                              staffId: result.staffId,
                              score: 0,
                              duration: 30,
                              attempt: result.attempt + 1,
                            });
                            setShowScoreModal(true);
                          }
                        }}
                      >
                        <RefreshCw size={14} />
                        安排补考
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'retake' && (
        <div className="card overflow-hidden">
          <div className="p-4 bg-warning-50 border-b border-warning-100 flex items-center gap-3">
            <AlertTriangle size={20} className="text-warning-600" />
            <div>
              <p className="font-medium text-warning-800">补考名单自动生成规则</p>
              <p className="text-sm text-warning-600">考试未通过且考试次数少于3次的员工自动进入补考名单，每人最多3次考试机会</p>
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>员工信息</th>
                <th>岗位</th>
                <th>所属门店</th>
                <th>考试名称</th>
                <th>当前得分</th>
                <th>及格线</th>
                <th>已考次数</th>
                <th>剩余机会</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {retakeList.map((result, index) => {
                const remainingAttempts = 3 - result.attempt;
                
                return (
                  <tr key={result.id} className="animate-slide-up" style={{ animationDelay: `${index * 20}ms` }}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img
                          src={staff.find(s => s.id === result.staffId)?.avatar || ''}
                          alt=""
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="font-medium text-neutral-700">{result.staffName}</p>
                          <p className="text-xs text-neutral-400">最近考试: {formatDate(result.submittedAt)}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={cn('tag', POSITION_COLORS[result.position])}>
                        {POSITION_LABELS[result.position]}
                      </span>
                    </td>
                    <td className="text-neutral-600">{staff.find(s => s.id === result.staffId)?.storeName}</td>
                    <td className="font-medium text-neutral-700">{result.examTitle}</td>
                    <td>
                      <span className="text-lg font-bold text-danger-600">{result.score}</span>
                    </td>
                    <td className="text-neutral-600">{result.passScore}</td>
                    <td className="text-neutral-600">{result.attempt} 次</td>
                    <td>
                      <span className={cn(
                        'badge',
                        remainingAttempts >= 2 ? 'badge-success' : 'badge-warning'
                      )}>
                        剩余 {remainingAttempts} 次
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          const exam = exams.find(e => e.id === result.examId);
                          if (exam) {
                            setSelectedExam(exam);
                            setScoreForm({
                              staffId: result.staffId,
                              score: 0,
                              duration: 30,
                              attempt: result.attempt + 1,
                            });
                            setShowScoreModal(true);
                          }
                        }}
                      >
                        <RefreshCw size={14} />
                        安排补考
                      </button>
                    </td>
                  </tr>
                );
              })}
              {retakeList.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-neutral-400">
                    <CheckCircle size={48} className="mx-auto mb-4 opacity-50 text-success-500" />
                    <p>暂无待补考人员</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedExam && !showScoreModal && (
        <div className="modal-backdrop" onClick={() => setSelectedExam(null)}>
          <div className="modal-content max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-neutral-700">{selectedExam.title}</h2>
                <p className="text-sm text-neutral-500 mt-1">关联课程: {selectedExam.courseName}</p>
              </div>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setSelectedExam(null)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">考试时长</p>
                  <p className="text-xl font-bold text-neutral-700 mt-1">{selectedExam.duration} 分钟</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">题目数量</p>
                  <p className="text-xl font-bold text-neutral-700 mt-1">{selectedExam.questionCount} 题</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">总分</p>
                  <p className="text-xl font-bold text-neutral-700 mt-1">{selectedExam.totalScore} 分</p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500">最大考试次数</p>
                  <p className="text-xl font-bold text-neutral-700 mt-1">{selectedExam.maxAttempts} 次</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-700 mb-3">分岗及格线设置</h3>
                <div className="grid grid-cols-4 gap-4">
                  {positionOptions.map(pos => (
                    <div
                      key={pos}
                      className={cn(
                        'p-4 rounded-xl border-2',
                        selectedExam.positions.includes(pos)
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 bg-neutral-50 opacity-60'
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={cn('tag', POSITION_COLORS[pos])}>
                          {POSITION_LABELS[pos]}
                        </span>
                        {!selectedExam.positions.includes(pos) && (
                          <span className="text-xs text-neutral-400">不适用</span>
                        )}
                      </div>
                      <p className="text-sm text-neutral-500">及格线</p>
                      <p className="text-2xl font-bold text-primary-600 mt-1">
                        {selectedExam.passScores[pos]} 分
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-neutral-700">已完成考试成绩 ({selectedExamResults.length}人)</h3>
                  {selectedExamResults.length > 0 && (
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => exportExamResults(selectedExamResults)}
                    >
                      <Download size={14} />
                      导出本次成绩
                    </button>
                  )}
                </div>
                {selectedExamResults.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 bg-neutral-50 rounded-xl">
                    <FileText size={48} className="mx-auto mb-4 opacity-50" />
                    <p>暂无考试成绩</p>
                  </div>
                ) : (
                  <div className="card overflow-hidden">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>员工姓名</th>
                          <th>岗位</th>
                          <th>得分</th>
                          <th>及格线</th>
                          <th>是否通过</th>
                          <th>考试次数</th>
                          <th>提交时间</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedExamResults.map(result => (
                          <tr key={result.id} className={cn(!result.passed && 'bg-danger-50')}>
                            <td className="font-medium text-neutral-700">{result.staffName}</td>
                            <td>
                              <span className={cn('tag text-xs', POSITION_COLORS[result.position])}>
                                {POSITION_LABELS[result.position]}
                              </span>
                            </td>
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
                            <td className="text-neutral-600">{formatDate(result.submittedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedExam(null)}
              >
                关闭
              </button>
              {selectedExam.status === 'published' && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowScoreModal(true)}
                >
                  <Plus size={16} />
                  录入成绩
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showScoreModal && selectedExam && (
        <div className="modal-backdrop" onClick={() => {
          setShowScoreModal(false);
          setScoreForm({ staffId: '', score: 0, duration: 30, attempt: 1 });
        }}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-700">
                {scoreForm.attempt > 1 ? '录入补考成绩' : '录入考试成绩'}
              </h2>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => {
                  setShowScoreModal(false);
                  setScoreForm({ staffId: '', score: 0, duration: 30, attempt: 1 });
                }}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="text-sm text-primary-600 font-medium">考试: {selectedExam.title}</p>
                <p className="text-xs text-primary-500 mt-1">第 {scoreForm.attempt} 次考试</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  选择员工 <span className="text-danger-500">*</span>
                </label>
                <select
                  className="input"
                  value={scoreForm.staffId}
                  onChange={(e) => setScoreForm({ ...scoreForm, staffId: e.target.value })}
                >
                  <option value="">请选择参考员工</option>
                  {eligibleStaff.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {POSITION_LABELS[s.position]} - {s.storeName}
                      ({POSITION_PASS_SCORES[s.position]}分及格)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  考试得分 <span className="text-danger-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input"
                  placeholder="请输入得分 (0-100)"
                  value={scoreForm.score || ''}
                  onChange={(e) => setScoreForm({ ...scoreForm, score: parseInt(e.target.value) || 0 })}
                />
                {scoreForm.staffId && (
                  <p className="text-xs text-neutral-500 mt-1">
                    该岗位及格线: {POSITION_PASS_SCORES[staff.find(s => s.id === scoreForm.staffId)?.position || 'doctor']} 分
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  用时 (分钟)
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedExam.duration}
                  className="input"
                  placeholder="请输入用时"
                  value={scoreForm.duration || ''}
                  onChange={(e) => setScoreForm({ ...scoreForm, duration: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowScoreModal(false);
                  setScoreForm({ staffId: '', score: 0, duration: 30, attempt: 1 });
                }}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSubmitScore}
                disabled={!scoreForm.staffId || scoreForm.score <= 0}
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-700">新建考试</h2>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  考试名称 <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="请输入考试名称"
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  关联课程 <span className="text-danger-500">*</span>
                </label>
                <select
                  className="input"
                  value={examForm.courseId}
                  onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })}
                >
                  <option value="">请选择关联课程</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  适用岗位 <span className="text-danger-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {positionOptions.map(pos => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => toggleExamPosition(pos)}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 border-2 rounded-lg cursor-pointer transition-all',
                        examForm.positions.includes(pos)
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300'
                      )}
                    >
                      <span className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center text-xs',
                        examForm.positions.includes(pos)
                          ? 'bg-primary-500 text-white'
                          : 'border border-neutral-300'
                      )}>
                        {examForm.positions.includes(pos) && <CheckCircle2 size={12} />}
                      </span>
                      <span className={cn('tag', POSITION_COLORS[pos])}>{POSITION_LABELS[pos]}</span>
                      <span className="text-xs text-neutral-500">
                        {POSITION_PASS_SCORES[pos]}分及格
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">考试时长 (分钟)</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="60"
                    value={examForm.duration}
                    onChange={(e) => setExamForm({ ...examForm, duration: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">题目数量</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="50"
                    value={examForm.questionCount}
                    onChange={(e) => setExamForm({ ...examForm, questionCount: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">最大考试次数</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="3"
                    value={examForm.maxAttempts}
                    onChange={(e) => setExamForm({ ...examForm, maxAttempts: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              {examForm.positions.length > 0 && (
                <div className="p-4 bg-primary-50 rounded-xl">
                  <p className="text-sm font-medium text-primary-800 mb-2">分岗及格线设置</p>
                  <div className="grid grid-cols-4 gap-3">
                    {examForm.positions.map(pos => (
                      <div key={pos} className="text-center">
                        <span className={cn('tag text-xs', POSITION_COLORS[pos])}>
                          {POSITION_LABELS[pos]}
                        </span>
                        <p className="text-lg font-bold text-primary-600 mt-1">
                          {POSITION_PASS_SCORES[pos]}分
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowCreateModal(false);
                  setExamForm({
                    title: '',
                    courseId: '',
                    positions: [],
                    duration: 60,
                    questionCount: 50,
                    maxAttempts: 3,
                  });
                }}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreateExam}
                disabled={!examForm.title || !examForm.courseId || examForm.positions.length === 0}
              >
                创建考试
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
