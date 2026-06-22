import { useAppStore } from '../../store';
import { useCountUp } from '../../hooks/useCountUp';
import {
  BookOpen,
  Users,
  CheckCircle,
  Award,
  FileText,
  AlertTriangle,
  Clock,
  TrendingUp,
  TrendingDown,
  Medal,
  Download,
  ChevronRight,
  Eye,
  Clock4,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { exportLearningRecords, exportExamResults } from '../../utils/export';

export default function Dashboard() {
  const {
    dashboardStats,
    regionStats,
    riskAlerts,
    learningRecords,
    examResults,
  } = useAppStore();

  const totalCourses = useCountUp(dashboardStats.totalCourses, 800, 0);
  const totalStaff = useCountUp(dashboardStats.totalStaff, 800, 100);
  const avgCompletionRate = useCountUp(dashboardStats.avgCompletionRate, 800, 200);
  const avgExamPassRate = useCountUp(dashboardStats.avgExamPassRate, 800, 300);

  const statCards = [
    {
      title: '课程总数',
      value: totalCourses.count,
      suffix: '门',
      icon: BookOpen,
      gradient: 'stat-card-gradient-blue',
      animation: 'animate-stagger-1',
      subValue: `+2 本周新增`,
    },
    {
      title: '员工总数',
      value: totalStaff.count,
      suffix: '人',
      icon: Users,
      gradient: 'stat-card-gradient-green',
      animation: 'animate-stagger-2',
      subValue: '覆盖 8 个区域',
    },
    {
      title: '平均完成率',
      value: avgCompletionRate.count,
      suffix: '%',
      icon: CheckCircle,
      gradient: 'stat-card-gradient-orange',
      animation: 'animate-stagger-3',
      subValue: dashboardStats.avgCompletionRate >= 80 ? '达标' : '未达标',
      subValueColor: dashboardStats.avgCompletionRate >= 80 ? 'text-success-200' : 'text-white/90',
    },
    {
      title: '考试通过率',
      value: avgExamPassRate.count,
      suffix: '%',
      icon: Award,
      gradient: 'stat-card-gradient-red',
      animation: 'animate-stagger-4',
      subValue: `${dashboardStats.pendingExams} 人待补考`,
    },
  ];

  const alertLevelColors = {
    high: 'bg-danger-50 border-danger-200',
    medium: 'bg-warning-50 border-warning-200',
    low: 'bg-neutral-50 border-neutral-200',
  };

  const alertIconColors = {
    high: 'text-danger-600',
    medium: 'text-warning-600',
    low: 'text-neutral-600',
  };

  const handleExportAll = () => {
    exportLearningRecords(learningRecords);
  };

  const handleExportExams = () => {
    exportExamResults(examResults);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-700">数据看板</h1>
          <p className="text-sm text-neutral-500 mt-1">
            实时监控各门店培训执行情况与合规风险
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary" onClick={handleExportExams}>
            <Download size={18} />
            导出考试成绩
          </button>
          <button className="btn btn-primary" onClick={handleExportAll}>
            <Download size={18} />
            导出培训记录
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={cn('stat-card', card.gradient, card.animation)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium">
                    {card.title}
                  </p>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold number-scroll">
                      {card.value}
                    </span>
                    <span className="text-2xl font-medium text-white/80">
                      {card.suffix}
                    </span>
                  </div>
                  <p className={cn('text-sm mt-2', card.subValueColor || 'text-white/70')}>
                    {card.subValue}
                  </p>
                </div>
                <div className="p-3 bg-white/20 rounded-xl">
                  <Icon size={24} className="text-white" />
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full" />
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full" />
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-neutral-700">待处理事项</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-warning-50 rounded-xl p-4 flex items-center gap-4 border border-warning-100">
              <div className="p-3 bg-warning-100 rounded-lg">
                <Clock4 size={24} className="text-warning-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-700">
                  {dashboardStats.pendingExams}
                </p>
                <p className="text-sm text-neutral-500">待考试人数</p>
              </div>
            </div>
            <div className="bg-danger-50 rounded-xl p-4 flex items-center gap-4 border border-danger-100">
              <div className="p-3 bg-danger-100 rounded-lg">
                <AlertTriangle size={24} className="text-danger-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-700">
                  {dashboardStats.expiringCertificates}
                </p>
                <p className="text-sm text-neutral-500">资质即将到期</p>
              </div>
            </div>
            <div className="bg-primary-50 rounded-xl p-4 flex items-center gap-4 border border-primary-100">
              <div className="p-3 bg-primary-100 rounded-lg">
                <FileText size={24} className="text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-700">
                  {dashboardStats.pendingRectifications}
                </p>
                <p className="text-sm text-neutral-500">待整改任务</p>
              </div>
            </div>
            <div className="bg-danger-50/80 rounded-xl p-4 flex items-center gap-4 border border-danger-200">
              <div className="p-3 bg-danger-100 rounded-lg">
                <AlertTriangle size={24} className="text-danger-600 risk-pulse" />
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-700">
                  {dashboardStats.riskStores}
                </p>
                <p className="text-sm text-neutral-500">风险门店</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-neutral-700">区域培训排名</h3>
            <span className="text-xs text-neutral-500">按综合完成率</span>
          </div>
          <div className="space-y-4">
            {regionStats.map((region, index) => {
              const rankColors = ['text-yellow-500', 'text-neutral-400', 'text-amber-600'];
              const rankBgColors = ['bg-yellow-100', 'bg-neutral-100', 'bg-amber-100'];
              return (
                <div key={region.region} className="flex items-center gap-4">
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                      index < 3 ? rankBgColors[index] : 'bg-neutral-100'
                    )}
                  >
                    {index < 3 ? (
                      <Medal
                        size={16}
                        className={rankColors[index]}
                      />
                    ) : (
                      <span className="text-neutral-500">{region.rank}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-neutral-700">
                        {region.region}
                      </span>
                      <div className="flex items-center gap-2">
                        {region.trend === 'up' && (
                          <TrendingUp size={14} className="text-success-600" />
                        )}
                        {region.trend === 'down' && (
                          <TrendingDown size={14} className="text-danger-600" />
                        )}
                        {region.trend === 'stable' && (
                          <span className="text-neutral-400">—</span>
                        )}
                        <span className="text-sm font-semibold text-neutral-700">
                          {region.learningCompletionRate}%
                        </span>
                      </div>
                    </div>
                    <div className="progress-bar">
                      <div
                      className="progress-bar-fill bg-gradient-to-r from-primary-400 to-primary-500"
                      style={{ width: `${region.learningCompletionRate}%` }}
                    />
                    </div>
                    <div className="flex justify-between mt-1 text-xs text-neutral-400">
                      <span>{region.storeCount} 家门店</span>
                      <span>{region.totalStaff} 名员工</span>
                      <span>通过率 {region.examPassRate}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-neutral-700">风险预警</h3>
            <span className="text-xs text-neutral-500">
              共 {riskAlerts.length} 条预警
            </span>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {riskAlerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  'p-4 rounded-xl border transition-all duration-300 hover:shadow-md cursor-pointer',
                  alertLevelColors[alert.level]
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn('mt-0.5', alertIconColors[alert.level])}>
                    <AlertTriangle size={20} className={alert.level === 'high' ? 'animate-pulse' : ''} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-neutral-700">
                        {alert.storeName}
                      </span>
                      <span
                        className={cn(
                          'badge',
                          alert.level === 'high' && 'badge-danger',
                          alert.level === 'medium' && 'badge-warning',
                          alert.level === 'low' && 'badge-neutral'
                        )}
                      >
                        {alert.level === 'high' && '高风险'}
                        {alert.level === 'medium' && '中风险'}
                        {alert.level === 'low' && '低风险'}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600">{alert.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-neutral-500">
                      <span>{alert.region}</span>
                      <span>
                        {alert.metric}: {alert.currentValue} (阈值: {alert.threshold})
                      </span>
                    </div>
                  </div>
                  <Eye size={16} className="text-neutral-400" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-neutral-700">培训完成率趋势</h3>
            <div className="flex gap-2">
              <button className="btn btn-sm bg-primary-50 text-primary-600 border-primary-100 hover:bg-primary-100">
                本周
              </button>
              <button className="btn btn-sm">本月</button>
            </div>
          </div>
          <div className="h-64 flex items-end justify-between gap-2 px-4">
            {[65, 72, 68, 75, 82, 78, 85, 81, 88, 84, 89, 92].map(
              (value, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-neutral-500">
                    {value}%
                  </span>
                  <div
                    className={cn(
                      'w-full rounded-t-md transition-all duration-500',
                      value >= 80
                        ? 'bg-gradient-to-t from-primary-500 to-primary-400'
                        : 'bg-gradient-to-t from-warning-400 to-warning-300'
                    )}
                    style={{ height: `${value - 50}%` }}
                  />
                  <span className="text-xs text-neutral-400">
                    {index % 2 === 0 ? `${index + 1}月` : ''}
                  </span>
                </div>
              )
            )}
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-neutral-100">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary-500" />
              <span className="text-xs text-neutral-500">达标门店</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-warning-400" />
              <span className="text-xs text-neutral-500">未达标门店</span>
            </div>
            <button className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700">
              查看详情 <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
