import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { suppliesAPI, requestsAPI } from '../services/api';
import { MapPin, User, Star, Clock, Eye, Tag, Heart, Send, ArrowLeft, AlertTriangle, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const CONDITION_LABELS = { nuevo: 'Nuevo', seminuevo: 'Seminuevo', usado_buen_estado: 'Usado - Buen estado', usado: 'Usado' };
const TYPE_LABELS = { donacion: 'Donación', venta: 'Venta', intercambio: 'Intercambio' };
const CATEGORY_LABELS = { ortopedico: 'Ortopédico', rehabilitacion: 'Rehabilitación', diagnostico: 'Diagnóstico', protesis: 'Prótesis', mobiliario: 'Mobiliario', consumibles: 'Consumibles', sangre: 'Sangre', otro: 'Otro' };

export default function SupplyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [supply, setSupply] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [currentImg, setCurrentImg] = useState(0);

  useEffect(() => {
    suppliesAPI.get(id).then((r) => setSupply(r.data)).catch(() => navigate('/supplies')).finally(() => setLoading(false));
  }, [id]);

  const handleContact = async () => {
    if (!user) return navigate('/login');
    setSending(true);
    try {
      await requestsAPI.create({ receiver_id: supply.owner.id, supply_id: supply.id, message: message || null });
      toast.success('¡Solicitud enviada! El proveedor recibirá tu solicitud.');
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al enviar solicitud');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
  if (!supply) return null;

  const images = supply.images || [];

  return (
    <div className="max-w-5xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={16} /> Volver
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Images */}
        <div className="lg:col-span-3">
          <div className="card overflow-hidden">
            <div className="aspect-[4/3] bg-gray-100 relative">
              {images.length > 0 ? (
                <img src={images[currentImg]?.image_url} alt={supply.title} className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl text-gray-300"><Package size={80} /></div>
              )}
              {supply.is_urgent && (
                <span className="absolute top-4 left-4 badge-urgent flex items-center gap-1 text-sm px-3 py-1">
                  <AlertTriangle size={14} /> Urgente
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button key={img.id} onClick={() => setCurrentImg(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all
                      ${i === currentImg ? 'border-primary-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="card p-6 mt-4">
            <h2 className="font-semibold text-gray-900 mb-3">Descripción</h2>
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{supply.description}</p>

            <div className="grid grid-cols-2 gap-4 mt-6">
              {supply.category && (
                <div><span className="text-xs text-gray-400">Categoría</span><p className="text-sm font-medium">{CATEGORY_LABELS[supply.category]}</p></div>
              )}
              {supply.condition && (
                <div><span className="text-xs text-gray-400">Condición</span><p className="text-sm font-medium">{CONDITION_LABELS[supply.condition]}</p></div>
              )}
              {supply.brand && (
                <div><span className="text-xs text-gray-400">Marca</span><p className="text-sm font-medium">{supply.brand}</p></div>
              )}
              {supply.model && (
                <div><span className="text-xs text-gray-400">Modelo</span><p className="text-sm font-medium">{supply.model}</p></div>
              )}
              <div><span className="text-xs text-gray-400">Cantidad</span><p className="text-sm font-medium">{supply.quantity}</p></div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-2 space-y-4">
          {/* Price & Title */}
          <div className="card p-6">
            <span className={supply.supply_type === 'donacion' ? 'badge-donation' : 'badge-sale'}>
              {TYPE_LABELS[supply.supply_type]}
            </span>
            <h1 className="text-xl font-bold text-gray-900 mt-3">{supply.title}</h1>

            {supply.supply_type === 'venta' && supply.price ? (
              <p className="text-2xl font-bold text-primary-700 mt-2">
                ${supply.price.toLocaleString('es-MX')} <span className="text-sm font-normal text-gray-400">{supply.currency}</span>
              </p>
            ) : (
              <p className="text-lg font-semibold text-medical-600 mt-2">Donación gratuita</p>
            )}

            <div className="flex items-center gap-4 mt-4 text-xs text-gray-400">
              {supply.city && <span className="flex items-center gap-1"><MapPin size={12} />{supply.city}, {supply.state}</span>}
              <span className="flex items-center gap-1"><Eye size={12} />{supply.views_count} vistas</span>
              <span className="flex items-center gap-1"><Clock size={12} />{new Date(supply.created_at).toLocaleDateString('es-MX')}</span>
            </div>
          </div>

          {/* Owner */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Publicado por</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center overflow-hidden">
                {supply.owner.avatar_url ? (
                  <img src={supply.owner.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User size={20} className="text-primary-600" />
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{supply.owner.full_name}</p>
                <p className="text-xs text-gray-500">@{supply.owner.username}</p>
                {supply.owner.rating_avg > 0 && (
                  <p className="flex items-center gap-1 text-xs text-amber-500 mt-0.5">
                    <Star size={12} fill="currentColor" /> {supply.owner.rating_avg.toFixed(1)} ({supply.owner.rating_count})
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Contact */}
          {user && user.id !== supply.owner.id && supply.status === 'disponible' && (
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Contactar al proveedor</h3>
              <textarea
                className="input-field resize-none h-24 text-sm mb-3"
                placeholder="Hola, me interesa este insumo..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button onClick={handleContact} disabled={sending}
                className="btn-primary w-full flex items-center justify-center gap-2">
                {sending ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><Send size={16} /> Enviar Solicitud</>
                )}
              </button>
            </div>
          )}

          {!user && (
            <div className="card p-6 text-center">
              <p className="text-sm text-gray-500 mb-3">Inicia sesión para contactar al proveedor</p>
              <button onClick={() => navigate('/login')} className="btn-primary w-full">Iniciar Sesión</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
