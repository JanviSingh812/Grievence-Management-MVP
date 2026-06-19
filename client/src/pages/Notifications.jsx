import React, { useState, useEffect, useCallback } from 'react';
import { Card, Pill, Skeleton, EmptyState } from '../components/UI';
import { IconBell, IconAlertTriangle, IconInfoCircle, IconCheck } from '@tabler/icons-react';
import api from '../utils/api';
import useAutoRefresh from '../hooks/useAutoRefresh';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);
  useAutoRefresh(fetchNotifications, 60000);

  const handleMarkRead = async (id) => {
    await api.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleMarkAllRead = async () => {
    await api.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  const filtered = filter === 'all' ? notifications :
    filter === 'unread' ? notifications.filter(n => !n.is_read) :
    notifications.filter(n => n.type === filter);

  const getIcon = (type) => {
    switch (type) {
      case 'critical': return <IconAlertTriangle size={16} className="text-red-500" />;
      case 'warning': return <IconAlertTriangle size={16} className="text-amber-500" />;
      case 'info': return <IconInfoCircle size={16} className="text-blue-500" />;
      default: return <IconBell size={16} className="text-text-tertiary" />;
    }
  };

  const getDotColor = (type) => {
    switch (type) {
      case 'critical': return 'bg-red-500';
      case 'warning': return 'bg-amber-500';
      case 'info': return 'bg-blue-500';
      default: return 'bg-border-primary';
    }
  };

  const getTimeSince = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  return (
    <div className="max-w-4xl mx-auto w-full animate-slide-up">
      <Card
        title={
          <span className="flex items-center gap-2">
            <IconBell size={16} className="text-accent" />
            System Alerts & Notifications
            {unreadCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                {unreadCount}
              </span>
            )}
          </span>
        }
        subtitle={
          unreadCount > 0 ? (
            <button onClick={handleMarkAllRead} className="text-[11px] text-accent hover:underline font-medium">
              Mark all read
            </button>
          ) : null
        }
      >
        {/* Filter tabs */}
        <div className="flex gap-1 mb-3 border-b border-border-tertiary">
          <FilterTab active={filter === 'all'} onClick={() => setFilter('all')} label="All" />
          <FilterTab active={filter === 'unread'} onClick={() => setFilter('unread')} label="Unread" count={unreadCount} />
          <FilterTab active={filter === 'critical'} onClick={() => setFilter('critical')} label="Critical" />
          <FilterTab active={filter === 'warning'} onClick={() => setFilter('warning')} label="Warnings" />
          <FilterTab active={filter === 'info'} onClick={() => setFilter('info')} label="Info" />
        </div>

        {loading ? <Skeleton lines={5} /> : (
          <div className="flex flex-col">
            {filtered.length > 0 ? (
              filtered.map((n, i) => (
                <div
                  key={n.id}
                  className={`flex items-start gap-3 py-3.5 border-b border-border-tertiary last:border-0 rounded-lg transition-all cursor-pointer hover:bg-background-secondary hover:-mx-2 hover:px-2 ${
                    !n.is_read ? 'bg-accent/3' : ''
                  }`}
                  onClick={() => !n.is_read && handleMarkRead(n.id)}
                >
                  <div className="mt-0.5 shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      {!n.is_read && <div className={`w-2 h-2 rounded-full shrink-0 mt-1 ${getDotColor(n.type)} animate-pulse-dot`} />}
                      <div className="flex-1">
                        <div className={`text-[13px] leading-snug ${!n.is_read ? 'font-semibold text-text-primary' : 'text-text-secondary'}`}>
                          {n.title}
                        </div>
                        {n.message && (
                          <div className="text-[11px] text-text-tertiary mt-1 leading-relaxed line-clamp-2">{n.message}</div>
                        )}
                        <div className="text-[10px] text-text-tertiary mt-1.5 flex items-center gap-2">
                          <span>{getTimeSince(n.created_at)}</span>
                          <span>·</span>
                          <span>{n.source}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <Pill color={n.type === 'critical' ? 'red' : n.type === 'warning' ? 'amber' : 'blue'}>
                      {n.type}
                    </Pill>
                    {n.is_read && (
                      <IconCheck size={14} className="text-emerald-500" />
                    )}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon={<IconBell size={32} />}
                title="No notifications"
                description={filter === 'unread' ? 'All caught up! No unread notifications.' : 'No notifications matching this filter.'}
              />
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function FilterTab({ active, onClick, label, count }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 text-[11px] border-b-2 mb-[-1px] transition-all font-medium ${
        active ? 'text-accent border-accent' : 'text-text-tertiary border-transparent hover:text-text-primary'
      }`}
    >
      {label}
      {count > 0 && <span className="ml-1 text-[9px] bg-red-500 text-white px-1 py-0.5 rounded-full">{count}</span>}
    </button>
  );
}
