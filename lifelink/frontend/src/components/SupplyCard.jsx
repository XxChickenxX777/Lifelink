import { Link } from 'react-router-dom';
import { MapPin, Eye, Clock, AlertTriangle, Heart } from 'lucide-react';

const TYPE_LABELS = { donacion: 'Donación', venta: 'Venta', intercambio: 'Intercambio' };
const CATEGORY_ICONS = {
  ortopedico: '🦴', rehabilitacion: '💪', diagnostico: '🔬', protesis: '🦿',
  mobiliario: '🛏️', consumibles: '💉', sangre: '🩸', otro: '📦'
};

export default function SupplyCard({ supply, onFavorite }) {
  const primaryImage = supply.images?.find((i) => i.is_primary) || supply.images?.[0];

  return (
    <Link to={`/supplies/${supply.id}`} className="card group overflow-hidden animate-fade-in">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {primaryImage ? (
          <img src={primaryImage.image_url} alt={supply.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            {CATEGORY_ICONS[supply.category] || '📦'}
          </div>
        )}
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {supply.is_urgent && (
            <span className="badge-urgent flex items-center gap-1">
              <AlertTriangle size={12} /> Urgente
            </span>
          )}
          <span className={supply.supply_type === 'donacion' ? 'badge-donation' : 'badge-sale'}>
            {TYPE_LABELS[supply.supply_type]}
          </span>
        </div>
        {onFavorite && (
          <button onClick={(e) => { e.preventDefault(); onFavorite(supply.id); }}
            className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-all">
            <Heart size={16} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 mb-1.5 group-hover:text-primary-600 transition-colors">
          {supply.title}
        </h3>

        {supply.supply_type === 'venta' && supply.price && (
          <p className="text-lg font-bold text-primary-700 mb-1.5">
            ${supply.price.toLocaleString('es-MX')} <span className="text-xs font-normal text-gray-400">{supply.currency}</span>
          </p>
        )}

        {supply.supply_type === 'donacion' && (
          <p className="text-sm font-semibold text-medical-600 mb-1.5">Donación gratuita</p>
        )}

        <div className="flex items-center gap-3 text-xs text-gray-400 mt-2">
          {supply.city && (
            <span className="flex items-center gap-1">
              <MapPin size={12} /> {supply.city}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Eye size={12} /> {supply.views_count}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {new Date(supply.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
          </span>
        </div>

        {/* Owner */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50">
          <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-[10px] font-bold text-primary-600 overflow-hidden">
            {supply.owner?.avatar_url ? (
              <img src={supply.owner.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              supply.owner?.full_name?.[0]
            )}
          </div>
          <span className="text-xs text-gray-500 truncate">{supply.owner?.full_name}</span>
        </div>
      </div>
    </Link>
  );
}
