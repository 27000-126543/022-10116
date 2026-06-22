import { useState, useEffect, useRef } from 'react';
import { Bell, Search, ChevronDown, LogOut, Settings, User as UserIcon } from 'lucide-react';
import { useAppStore } from '../../store';
import { cn } from '../../lib/utils';
import { formatDateTimeFull } from '../../utils/date';

export default function Header() {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-neutral-200 fixed top-0 right-0 left-0 z-30">
      <div className="h-full flex items-center justify-between px-6 ml-64">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="搜索课程、员工、门店..."
              className="input w-80 pl-10 py-1.5 bg-neutral-50 border-transparent focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-neutral-100 transition-colors"
            >
              <Bell size={20} className="text-neutral-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center font-medium animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-dropdown border border-neutral-100 overflow-hidden animate-slide-up">
                <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
                  <h3 className="font-semibold text-neutral-700">通知中心</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      全部已读
                    </button>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-neutral-400">
                      暂无通知
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => markNotificationRead(notification.id)}
                        className={cn(
                          'p-4 border-b border-neutral-50 hover:bg-neutral-50 cursor-pointer transition-colors',
                          !notification.read && 'bg-primary-50/50'
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={cn(
                            'w-2 h-2 mt-2 rounded-full',
                            notification.read ? 'bg-transparent' : 'bg-primary-500'
                          )} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-neutral-700">{notification.title}</p>
                            <p className="text-xs text-neutral-500 mt-1">{notification.message}</p>
                            <p className="text-xs text-neutral-400 mt-2">
                              {formatDateTimeFull(notification.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-8 w-px bg-neutral-200" />

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-neutral-100 transition-colors"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-neutral-700">{currentUser.name}</p>
                <p className="text-xs text-neutral-500">
                  {currentUser.role === 'operation-director' && '运营总监'}
                  {currentUser.role === 'medical-director' && '医务负责人'}
                  {currentUser.role === 'area-supervisor' && '区域督导'}
                </p>
              </div>
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-9 h-9 rounded-full ring-2 ring-white shadow-sm"
              />
              <ChevronDown size={16} className="text-neutral-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-dropdown border border-neutral-100 overflow-hidden animate-slide-up">
                <div className="p-4 border-b border-neutral-100">
                  <div className="flex items-center gap-3">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="font-medium text-neutral-700">{currentUser.name}</p>
                      <p className="text-xs text-neutral-500">
                        {currentUser.role === 'operation-director' && '运营总监'}
                        {currentUser.role === 'medical-director' && '医务负责人'}
                        {currentUser.role === 'area-supervisor' && '区域督导'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-2">
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-600 hover:bg-neutral-50 transition-colors">
                    <UserIcon size={16} />
                    个人中心
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-600 hover:bg-neutral-50 transition-colors">
                    <Settings size={16} />
                    系统设置
                  </button>
                  <div className="h-px bg-neutral-100 my-1" />
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-danger-600 hover:bg-danger-50 transition-colors">
                    <LogOut size={16} />
                    退出登录
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
