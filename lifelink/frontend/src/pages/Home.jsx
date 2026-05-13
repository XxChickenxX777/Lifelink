import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { suppliesAPI } from '../services/api';
import SupplyCard from '../components/SupplyCard';
import { Search, ArrowRight, Heart, Shield, Users, Droplets } from 'lucide-react';

const CATEGORIES = [
  { key: 'ortopedico', icon: '🦴', label: 'Ortopédico' },
  { key: 'rehabilitacion', icon: '💪', label: 'Rehabilitación' },
  { key: 'diagnostico', icon: '🔬', label: 'Diagnóstico' },
  { key: 'protesis', icon: '🦿', label: 'Prótesis' },
  { key: 'mobiliario', icon: '🛏️', label: 'Mobiliario' },
  { key: 'consumibles', icon: '💉', label: 'Consumibles' },
  { key: 'sangre', icon: '🩸', label: 'Sangre' },
  { key: 'otro', icon: '📦', label: 'Otros' },
];

export default function Home() {
  const { user } = useAuth();
  const [recent, setRecent] = useState([]);
  const [urgent, setUrgent] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    suppliesAPI.list({ limit: 8, sort_by: 'created_at', order: 'desc' })
      .then((r) => setRecent(r.data.items))
      .catch(() => {});
    suppliesAPI.list({ limit: 4, is_urgent: true })
      .then((r) => setUrgent(r.data.items))
      .catch(() => {});
  }, []);

  return (
    <div className="-mx-4 sm:-mx-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-800 to-primary-950 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 -left-20 w-72 h-72 bg-medical-500 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary-400 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
              Conectamos vidas a través de{' '}
              <span className="text-medical-300">insumos médicos</span>
            </h1>
            <p className="text-primary-200 text-base sm:text-lg mb-8 leading-relaxed">
              Plataforma de intercambio donde puedes donar, vender o encontrar equipos médicos que salvan vidas. Desde sillas de ruedas hasta equipo de diagnóstico.
            </p>

            {/* Search bar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar insumos médicos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchQuery && (window.location.href = `/supplies?query=${searchQuery}`)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-medical-400"
                />
              </div>
              <Link to={`/supplies${searchQuery ? `?query=${searchQuery}` : ''}`} className="bg-medical-500 hover:bg-medical-600 text-white px-6 rounded-2xl flex items-center font-semibold text-sm transition-colors">
                Buscar
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: Heart, label: 'Donaciones activas', value: '150+', color: 'text-accent-500' },
            { icon: Users, label: 'Usuarios registrados', value: '500+', color: 'text-primary-600' },
            { icon: Shield, label: 'Entregas exitosas', value: '320+', color: 'text-success-600' },
            { icon: Droplets, label: 'Donantes de sangre', value: '80+', color: 'text-medical-600' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-4 sm:p-5 text-center">
              <Icon size={24} className={`${color} mx-auto mb-2`} />
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Categorías</h2>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {CATEGORIES.map((cat) => (
            <Link key={cat.key} to={`/supplies?category=${cat.key}`}
              className="card p-3 sm:p-4 text-center hover:bg-primary-50 hover:border-primary-200 transition-all group">
              <span className="text-2xl sm:text-3xl block mb-1">{cat.icon}</span>
              <span className="text-[10px] sm:text-xs font-medium text-gray-600 group-hover:text-primary-700">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Urgent */}
      {urgent.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              🚨 Solicitudes Urgentes
            </h2>
            <Link to="/supplies?is_urgent=true" className="text-sm text-primary-600 font-medium flex items-center gap-1 hover:underline">
              Ver todas <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {urgent.map((s) => <SupplyCard key={s.id} supply={s} />)}
          </div>
        </section>
      )}

      {/* Recent */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Publicaciones recientes</h2>
          <Link to="/supplies" className="text-sm text-primary-600 font-medium flex items-center gap-1 hover:underline">
            Ver todas <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recent.map((s) => <SupplyCard key={s.id} supply={s} />)}
        </div>
        {recent.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg mb-2">Aún no hay publicaciones</p>
            {user && <Link to="/publish" className="btn-primary mt-4 inline-block">Publica el primero</Link>}
          </div>
        )}
      </section>
    </div>
  );
}
