import React, { useState, useEffect } from 'react';
import { Bell, Check } from 'lucide-react';
import api from '../api/axios';

const NotificationBell = () => {
  // --- Devlet Değişkenleri (State Variables) ---
  // Bildirimlerin listesini tutar
  const [notifications, setNotifications] = useState([]);
  // Bildirim penceresinin açık/kapalı durumunu kontrol eder
  const [isOpen, setIsOpen] = useState(false);
  // Okunmamış bildirim olup olmadığını kontrol eder (kırmızı nokta gösterimi için)
  const [hasUnread, setHasUnread] = useState(false);

  // --- API İşlemleri ---
  // Sunucudan (Backend) kullanıcının bildirimlerini çeker
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/notifications');
      // Gelen veri formatını kontrol et ve ayıkla
      const data = res.data.data || res.data;
      const notifs = Array.isArray(data) ? data : [];
      setNotifications(notifs);
      // Eğer en az bir tane okunmamış (isRead: false) bildirim varsa true yap
      setHasUnread(notifs.some((n) => !n.isRead));
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // --- Yan Etkiler (Effects) ---
  // Bileşen ilk yüklendiğinde ve belirli aralıklarla çalışır
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications(); // İlk yüklemede bildirimleri çek
    // Her 30 saniyede bir bildirimleri otomatik güncelle (Polling)
    const interval = setInterval(fetchNotifications, 30000);
    // Bileşen ekrandan kaldırıldığında (unmount) zamanlayıcıyı temizle
    return () => clearInterval(interval);
  }, []);

  // --- Olay İşleyiciler (Event Handlers) ---
  // Tüm bildirimleri "Okundu" olarak işaretler
  const handleMarkAsRead = async () => {
    try {
      await api.patch('/api/notifications/read-all', {});
      // State üzerindeki bildirimleri de güncelleyerek anlık değişim sağla
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setHasUnread(false);
    } catch (error) {
      console.error('Error marking read:', error);
    }
  };

  // Bildirim penceresini açar/kapatır
  const toggleOpen = () => {
    // Açılırken güncel veriyi çek
    if (!isOpen) fetchNotifications();
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative">
      {/* --- Zil Butonu --- */}
      <button
        onClick={toggleOpen}
        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors relative"
      >
        <Bell size={20} />
        {/* Okunmamış bildirim varsa kırmızı nokta göster */}
        {hasUnread && (
          <span className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        )}
      </button>

      {/* --- Açılır Pencere (Dropdown) --- */}
      {isOpen && (
        <>
          {/* Arka plan overlay - boşluğa tıklayınca kapatmak için */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>

          {/* Bildirim Listesi Kutusu */}
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Başlık Alanı */}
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

            {/* Liste İçeriği */}
            <div className="max-h-[300px] overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    // Okunmamış bildirimleri hafif mavi tonda göster
                    className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!notification.isRead ? 'bg-blue-50/30' : ''}`}
                  >
                    <div className="flex gap-3">
                      {/* Okunmamış işareti (Mavi nokta) */}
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
                // Bildirim yoksa boş durum mesajı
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
