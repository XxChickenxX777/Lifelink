import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notificationsAPI } from '../services/api';
import { Bell, CheckCheck, Clock, MessageCircle, UserCheck, UserX, Info } from 'lucide-react';

const TYPE_ICONS = {
  solicitud_nueva: MessageCircle, solicitud_aceptada: UserCheck,
  solicitud_rechazada: UserX, mensaje_nuevo: MessageCircle,
  resena_nueva: Bell, sistema: Info,
};
const TYPE_COLORS = {
  solicitud_nueva: 'bg-primary-100 text-primary-600', solicitud_aceptada: 'bg-green-100 text-green-600',
  solicitud_rechazada: 'bg-red-100 text-red-600', mensaje_nuevo: 'bg-blue-100 text-blue-600',
  resena_nueva: 'bg-amber-100 text-amber-600', sistema: 'bg-gray-100 text-gray-600',
};

export default function Notifications() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsAPI.getAll().then(r => setNotifs(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    await notificationsAPI.markAllRead();
    setNotifs(notifs.map(n => ({ ...n, is_read: true })));
  };

  const markRead = async (id) => {
    await notificationsAPI.markRead(id);
    setNotifs(notifs.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notificaciones</h1>
        {notifs.some(n => !n.is_read) && (
          <button onClick={markAllRead} className="btn-secondary text-xs flex items-center gap-1">
            <CheckCheck size={14} /> Marcar todas como leídas
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
      ) : notifs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Bell size={40} className="mx-auto mb-3 opacity-40" />
          <p>No tienes notificaciones</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map((n) => {
            const Icon = TYPE_ICONS[n.type] || Bell;
            const colorCls = TYPE_COLORS[n.type] || 'bg-gray-100 text-gray-600';
            return (
              <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                className={`card p-4 flex items-start gap-3 cursor-pointer transition-all animate-fade-in
                  ${!n.is_read ? 'bg-primary-50/50 border-primary-100' : 'opacity-70'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorCls}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!n.is_read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{n.content}</p>
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <Clock size={10} />
                    {new Date(n.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {!n.is_read && <div className="w-2.5 h-2.5 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
