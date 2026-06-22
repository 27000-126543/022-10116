import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  Users,
  FileCheck,
  Award,
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';

const navItems = [
  { path: '/dashboard', label: '数据看板', icon: LayoutDashboard },
  { path: '/courses', label: '课程标准', icon: BookOpen },
  { path: '/store-plans', label: '门店计划', icon: Calendar },
  { path: '/staff', label: '人员花名册', icon: Users },
  { path: '/exams', label: '考试发布', icon: FileCheck },
  { path: '/certificates', label: '证照资质', icon: Award },
  { path: '/inspections', label: '巡检整改', icon: ClipboardCheck },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-white border-r border-neutral-200 z-40 transition-all duration-300 flex flex-col',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-neutral-100">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">医</span>
            </div>
            <span className="font-bold text-neutral-700">医美培训管理</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 mx-auto rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">医</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-md hover:bg-neutral-100 transition-colors"
        >
          {collapsed ? (
            <ChevronRight size={18} className="text-neutral-500" />
          ) : (
            <ChevronLeft size={18} className="text-neutral-500" />
          )}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'sidebar-link',
                isActive && 'sidebar-link-active',
                collapsed && 'justify-center px-2'
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="p-4 border-t border-neutral-100">
          <div className="bg-primary-50 rounded-xl p-4">
            <p className="text-xs text-primary-600 font-medium mb-1">今日提醒</p>
            <p className="text-sm text-neutral-600">
              3 家门店培训待监督
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
