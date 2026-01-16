import React, { useState, useEffect } from 'react';
import { Bell, Check } from 'lucide-react';
import axios from '../api/axios';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      const data = res.data.data || res.data;
      const notifs = Array.isArray(data) ? data : [];
      setNotifications(notifs);
      setHasUnread(notifs.some((n) => !n.isRead));
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        '/api/notifications/read-all',
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setHasUnread(false);
    } catch (error) {
      console.error('Error marking read:', error);
    }
  };

  const toggleOpen = () => {
    if (!isOpen) fetchNotifications();
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative">
      <button
        onClick={toggleOpen}
        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors relative"
      >
        <Bell size={20} />
        {hasUnread && (
          <span className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Bildirimler</h3>
              {hasUnread && (
                <button
                  onClick={handleMarkAsRead}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                >
                  <Check size={12} /> Hepsini Oku
                </button>
              )}
            </div>
            <div className="max-h-[300px] overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!notification.isRead ? 'bg-blue-50/30' : ''}`}
                  >
                    <div className="flex gap-3">
                      <div
                        className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0"
                        style={{ opacity: notification.isRead ? 0 : 1 }}
                      ></div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">
                          {notification.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">{notification.message}</p>
                        <p className="text-[10px] text-slate-400 mt-2">
                          {new Date(notification.createdAt).toLocaleString('tr-TR')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-sm">Bildiriminiz yok.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
