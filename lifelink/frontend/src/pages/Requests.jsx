import { useState, useEffect } from 'react';
import { requestsAPI } from '../services/api';
import { Send, Inbox, Check, X, Clock, User } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS = { pendiente: { label: 'Pendiente', cls: 'bg-amber-100 text-amber-700' }, aceptada: { label: 'Aceptada', cls: 'bg-green-100 text-green-700' }, rechazada: { label: 'Rechazada', cls: 'bg-red-100 text-red-700' }, cancelada: { label: 'Cancelada', cls: 'bg-gray-100 text-gray-500' }, completada: { label: 'Completada', cls: 'bg-blue-100 text-blue-700' } };

export default function Requests() {
  const [tab, setTab] = useState('received');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = tab === 'received' ? await requestsAPI.getReceived() : await requestsAPI.getSent();
      setRequests(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [tab]);

  const handleRespond = async (id, status) => {
    try {
      await requestsAPI.respond(id, { status });
      toast.success(status === 'aceptada' ? 'Solicitud aceptada' : 'Solicitud rechazada');
      fetch();
    } catch (err) { toast.error(err.response?.data?.detail || 'Error'); }
  };

  const handleCancel = async (id) => {
    try { await requestsAPI.cancel(id); toast.success('Solicitud cancelada'); fetch(); }
    catch (err) { toast.error('Error al cancelar'); }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Solicitudes</h1>

      <div className="flex gap-2 mb-6">
        {[['received', <Inbox size={16} />, 'Recibidas'], ['sent', <Send size={16} />, 'Enviadas']].map(([key, icon, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
              ${tab === key ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {icon} {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No hay solicitudes {tab === 'received' ? 'recibidas' : 'enviadas'}</div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div key={req.id} className="card p-5 animate-fade-in">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                    <User size={18} className="text-primary-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {tab === 'received' ? req.sender.full_name : req.receiver.full_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      @{tab === 'received' ? req.sender.username : req.receiver.username}
                    </p>
                  </div>
                </div>
                <span className={`badge ${STATUS[req.status]?.cls}`}>{STATUS[req.status]?.label}</span>
              </div>

              {req.message && <p className="text-sm text-gray-600 mt-3 pl-13">{req.message}</p>}
              {req.response_message && (
                <p className="text-sm text-gray-500 mt-2 pl-13 italic">Respuesta: {req.response_message}</p>
              )}

              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock size={12} /> {new Date(req.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>

                {tab === 'received' && req.status === 'pendiente' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleRespond(req.id, 'aceptada')} className="btn-success text-xs flex items-center gap-1">
                      <Check size={14} /> Aceptar
                    </button>
                    <button onClick={() => handleRespond(req.id, 'rechazada')} className="btn-danger text-xs flex items-center gap-1">
                      <X size={14} /> Rechazar
                    </button>
                  </div>
                )}
                {tab === 'sent' && req.status === 'pendiente' && (
                  <button onClick={() => handleCancel(req.id)} className="btn-secondary text-xs">Cancelar</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
