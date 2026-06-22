import { useState } from 'react';
import { useAppStore } from '../../store';
import {
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Award,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
  X,
  FileText,
  Clock,
  User,
  MapPin,
  Shield,
  ExternalLink,
} from 'lucide-react';
import { cn, POSITION_LABELS, POSITION_COLORS, POSITION_PASS_SCORES } from '../../types';
import { formatDate, getDaysUntilExpire } from '../../utils/date';
import { exportCertificates } from '../../utils/export';
import type { Certificate, Position } from '../../types';

const statusLabels = {
  valid: '有效',
  expiring: '即将到期',
  expired: '已过期',
};

const statusColors = {
  valid: 'badge-success',
  expiring: 'badge-warning',
  expired: 'badge-danger',
};

const positionOptions: Position[] = ['doctor', 'nurse', 'consultant', 'reception'];

export default function Certificates() {
  const { certificates, staff, stores } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [selectedStore, setSelectedStore] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredCerts = certificates.filter(c => {
    if (selectedPosition !== 'all' && c.position !== selectedPosition) return false;
    if (selectedStore !== 'all') {
      const staffMember = staff.find(s => s.id === c.staffId);
      if (!staffMember || staffMember.storeId !== selectedStore) return false;
    }
    if (selectedStatus !== 'all' && c.status !== selectedStatus) return false;
    if (searchQuery && !c.staffName.includes(searchQuery) && !c.typeLabel.includes(searchQuery) && !c.certificateNo.includes(searchQuery)) return false;
    return true;
  });

  const certStats = [
    { label: '总资质数', value: certificates.length, icon: Award, color: 'stat-card-gradient-blue' },
    { label: '有效', value: certificates.filter(c => c.status === 'valid').length, icon: CheckCircle, color: 'stat-card-gradient-green' },
    { label: '即将到期', value: certificates.filter(c => c.status === 'expiring').length, icon: AlertTriangle, color: 'stat-card-gradient-orange' },
    { label: '已过期', value: certificates.filter(c => c.status === 'expired').length, icon: XCircle, color: 'stat-card-gradient-red' },
  ];

  const getStaffById = (id: string) => staff.find(s => s.id === id);

  const getExpiryWarningLevel = (cert: Certificate) => {
    const days = getDaysUntilExpire(cert.expireDate);
    if (days <= 0) return { level: 'expired', label: '已过期', color: 'text-danger-600 bg-danger-50' };
    if (days <= 30) return { level: 'critical', label: `剩余${days}天`, color: 'text-danger-600 bg-danger-50 animate-pulseSoft' };
    if (days <= 60) return { level: 'warning', label: `剩余${days}天`, color: 'text-warning-600 bg-warning-50' };
    if (days <= 90) return { level: 'notice', label: `剩余${days}天`, color: 'text-primary-600 bg-primary-50' };
    return { level: 'normal', label: '有效', color: 'text-success-600 bg-success-50' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-700">证照资质</h1>
          <p className="text-sm text-neutral-500 mt-1">
            医师资质管理、项目授权关联、有效期多级预警
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="btn btn-secondary"
            onClick={() => exportCertificates(certificates)}
          >
            <Download size={18} />
            导出资质
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={18} />
            新增资质
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {certStats.map((stat, index) => {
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

      {certificates.filter(c => c.status === 'expiring').length > 0 && (
        <div className="p-4 bg-warning-50 border border-warning-200 rounded-xl flex items-start gap-3">
          <AlertTriangle size={20} className="text-warning-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-medium text-warning-800">资质到期预警</p>
            <p className="text-sm text-warning-600 mt-1">
              共有 <span className="font-bold">{certificates.filter(c => c.status === 'expiring').length}</span> 本资质即将到期，
              其中 <span className="font-bold text-danger-600">{certificates.filter(c => getDaysUntilExpire(c.expireDate) > 0 && getDaysUntilExpire(c.expireDate) <= 30).length}</span> 本将在30天内过期，
              请及时通知相关人员办理续期。
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {certificates.filter(c => getDaysUntilExpire(c.expireDate) > 0 && getDaysUntilExpire(c.expireDate) <= 30).slice(0, 5).map(cert => (
                <span key={cert.id} className="inline-flex items-center gap-1 px-3 py-1 bg-danger-100 text-danger-700 text-xs rounded-full animate-pulseSoft">
                  <User size={12} />
                  {cert.staffName} - {cert.typeLabel} ({getDaysUntilExpire(cert.expireDate)}天后到期)
                </span>
              ))}
              {certificates.filter(c => getDaysUntilExpire(c.expireDate) > 0 && getDaysUntilExpire(c.expireDate) <= 30).length > 5 && (
                <span className="inline-flex items-center px-3 py-1 bg-danger-100 text-danger-700 text-xs rounded-full">
                  还有{certificates.filter(c => getDaysUntilExpire(c.expireDate) > 0 && getDaysUntilExpire(c.expireDate) <= 30).length - 5}人...
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="搜索员工姓名、资质类型、证件编号..."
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
              <option value="valid">有效</option>
              <option value="expiring">即将到期</option>
              <option value="expired">已过期</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>持证人信息</th>
              <th>资质类型</th>
              <th>证件编号</th>
              <th>发证日期</th>
              <th>有效期至</th>
              <th>剩余天数</th>
              <th>授权项目</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredCerts.map((cert, index) => {
              const staffMember = getStaffById(cert.staffId);
              const expiryInfo = getExpiryWarningLevel(cert);
              
              return (
                <tr key={cert.id} className="animate-slide-up" style={{ animationDelay: `${index * 20}ms` }}>
                  <td>
                    <div className="flex items-center gap-3">
                      <img src={staffMember?.avatar || ''} alt="" className="w-10 h-10 rounded-full" />
                      <div>
                        <p className="font-medium text-neutral-700">{cert.staffName}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={cn('tag text-xs', POSITION_COLORS[cert.position])}>
                            {POSITION_LABELS[cert.position]}
                          </span>
                          <span className="text-xs text-neutral-400 flex items-center gap-1">
                            <MapPin size={10} />
                            {staffMember?.storeName}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-primary-100 rounded-lg">
                        <Award size={16} className="text-primary-600" />
                      </div>
                      <span className="font-medium text-neutral-700">{cert.typeLabel}</span>
                    </div>
                  </td>
                  <td>
                    <span className="font-mono text-sm text-neutral-600">{cert.certificateNo}</span>
                  </td>
                  <td className="text-neutral-600">{formatDate(cert.issueDate)}</td>
                  <td className={cn(
                    'font-medium',
                    cert.status === 'expiring' && 'text-warning-600',
                    cert.status === 'expired' && 'text-danger-600'
                  )}>
                    {formatDate(cert.expireDate)}
                  </td>
                  <td>
                    <span className={cn(
                      'inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full',
                      expiryInfo.color
                    )}>
                      <Clock size={12} className="mr-1" />
                      {expiryInfo.label}
                    </span>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {cert.authorizedProjects.slice(0, 3).map((project, i) => (
                        <span key={i} className="tag bg-primary-50 text-primary-700 text-xs">
                          {project}
                        </span>
                      ))}
                      {cert.authorizedProjects.length > 3 && (
                        <span className="tag bg-neutral-100 text-neutral-600 text-xs">
                          +{cert.authorizedProjects.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={cn('badge', statusColors[cert.status])}>
                      {statusLabels[cert.status]}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => setSelectedCert(cert)}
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

      {selectedCert && (
        <div className="modal-backdrop" onClick={() => setSelectedCert(null)}>
          <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  'p-3 rounded-xl',
                  selectedCert.status === 'valid' ? 'bg-success-100' :
                  selectedCert.status === 'expiring' ? 'bg-warning-100' : 'bg-danger-100'
                )}>
                  <Award size={28} className={cn(
                    selectedCert.status === 'valid' ? 'text-success-600' :
                    selectedCert.status === 'expiring' ? 'text-warning-600' : 'text-danger-600'
                  )} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-neutral-700">{selectedCert.typeLabel}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn('badge', statusColors[selectedCert.status])}>
                      {statusLabels[selectedCert.status]}
                    </span>
                    <span className="text-sm text-neutral-500">持证人: {selectedCert.staffName}</span>
                  </div>
                </div>
              </div>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setSelectedCert(null)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">证件编号</p>
                    <p className="font-medium text-neutral-700 font-mono">{selectedCert.certificateNo}</p>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">发证机关</p>
                    <p className="font-medium text-neutral-700">{selectedCert.issuingAuthority}</p>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">发证日期</p>
                    <p className="font-medium text-neutral-700">{formatDate(selectedCert.issueDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">有效期至</p>
                    <p className={cn(
                      'font-medium',
                      selectedCert.status === 'expiring' && 'text-warning-600',
                      selectedCert.status === 'expired' && 'text-danger-600'
                    )}>
                      {formatDate(selectedCert.expireDate)}
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">持证人</p>
                    <div className="flex items-center gap-2">
                      <img
                        src={getStaffById(selectedCert.staffId)?.avatar || ''}
                        alt=""
                        className="w-8 h-8 rounded-full"
                      />
                      <span className="font-medium text-neutral-700">{selectedCert.staffName}</span>
                      <span className={cn('tag text-xs', POSITION_COLORS[selectedCert.position])}>
                        {POSITION_LABELS[selectedCert.position]}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">所属门店</p>
                    <p className="font-medium text-neutral-700">{getStaffById(selectedCert.staffId)?.storeName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">有效期状态</p>
                    <span className={cn(
                      'inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full',
                      getExpiryWarningLevel(selectedCert).color
                    )}>
                      <Clock size={14} className="mr-1.5" />
                      {getExpiryWarningLevel(selectedCert).label}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-neutral-50 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                  <Shield size={18} className="text-primary-600" />
                  <h3 className="font-semibold text-neutral-700">授权医美项目</h3>
                </div>
                <p className="text-sm text-neutral-500 mb-3">
                  持证人仅可在以下授权范围内开展医美操作，无授权项目不可操作
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedCert.authorizedProjects.map((project, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-primary-200 text-primary-700 rounded-lg text-sm font-medium"
                    >
                      <CheckCircle size={14} className="text-success-500" />
                      {project}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-primary-50 rounded-xl">
                  <p className="text-sm text-primary-600 font-medium mb-2">项目授权规则</p>
                  <ul className="text-xs text-primary-700 space-y-1">
                    <li>• 医师资格证: 可操作所有常规医美项目</li>
                    <li>• 美容主诊医师证: 可独立开展美容项目</li>
                    <li>• 注射资质证书: 可进行注射类操作</li>
                  </ul>
                </div>
                <div className="p-4 bg-warning-50 rounded-xl">
                  <p className="text-sm text-warning-600 font-medium mb-2">续期提醒</p>
                  <ul className="text-xs text-warning-700 space-y-1">
                    <li>• 提前90天系统自动提醒</li>
                    <li>• 提前60天区域督导通知</li>
                    <li>• 提前30天门店负责人督办</li>
                  </ul>
                </div>
              </div>

              {selectedCert.status === 'expiring' && (
                <div className="p-4 bg-danger-50 border border-danger-200 rounded-xl flex items-start gap-3">
                  <AlertTriangle size={20} className="text-danger-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-danger-800">紧急提醒：资质即将过期</p>
                    <p className="text-sm text-danger-600 mt-1">
                      该资质将于 <span className="font-bold">{getDaysUntilExpire(selectedCert.expireDate)}天后</span> 到期，
                      请立即通知 {selectedCert.staffName} 办理续期手续，
                      过期后相关授权项目将自动暂停。
                    </p>
                    <div className="flex gap-2 mt-3">
                      <button className="btn btn-sm btn-danger">
                        <ExternalLink size={14} />
                        发送续期通知
                      </button>
                      <button className="btn btn-sm btn-secondary">
                        标记已办理
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedCert(null)}
              >
                关闭
              </button>
              <button className="btn btn-primary">
                <FileText size={16} />
                导出资质证明
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-700">新增资质证书</h2>
              <button
                className="p-1 rounded-lg hover:bg-neutral-100"
                onClick={() => setShowAddModal(false)}
              >
                <X size={20} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  选择持证人 <span className="text-danger-500">*</span>
                </label>
                <select className="input">
                  <option value="">请选择员工</option>
                  {staff.filter(s => s.position === 'doctor').map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {POSITION_LABELS[s.position]} - {s.storeName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    资质类型 <span className="text-danger-500">*</span>
                  </label>
                  <select className="input">
                    <option value="">请选择资质类型</option>
                    <option value="medical-practice">医师资格证</option>
                    <option value="cosmetology-main">美容主诊医师证</option>
                    <option value="injector-qualification">注射资质证书</option>
                    <option value="nurse-qualification">护士执业证书</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    证件编号 <span className="text-danger-500">*</span>
                  </label>
                  <input type="text" className="input" placeholder="请输入证件编号" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    发证日期 <span className="text-danger-500">*</span>
                  </label>
                  <input type="date" className="input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    有效期至 <span className="text-danger-500">*</span>
                  </label>
                  <input type="date" className="input" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  发证机关 <span className="text-danger-500">*</span>
                </label>
                <input type="text" className="input" placeholder="请输入发证机关名称" />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  授权项目 <span className="text-danger-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {['热玛吉', '超声炮', '皮秒', '玻尿酸注射', '肉毒素注射', '水光针', '微针', '光子嫩肤'].map((project, i) => (
                    <label key={i} className="flex items-center gap-2 px-3 py-2 border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-50">
                      <input type="checkbox" className="rounded text-primary-500" />
                      <span className="text-sm text-neutral-700">{project}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  证件扫描件
                </label>
                <div className="border-2 border-dashed border-neutral-200 rounded-xl p-8 text-center hover:border-primary-400 transition-colors cursor-pointer">
                  <FileText size={40} className="mx-auto text-neutral-400 mb-2" />
                  <p className="text-sm text-neutral-500">点击或拖拽上传证件扫描件</p>
                  <p className="text-xs text-neutral-400 mt-1">支持 JPG、PNG、PDF 格式</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3">
              <button
                className="btn btn-secondary"
                onClick={() => setShowAddModal(false)}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowAddModal(false)}
              >
                保存资质
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
