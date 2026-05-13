import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { suppliesAPI } from '../services/api';
import SupplyCard from '../components/SupplyCard';
import { Plus, Package } from 'lucide-react';

export default function MySupplies() {
  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    suppliesAPI.getMy().then(r => setSupplies(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mis Publicaciones</h1>
        <Link to="/publish" className="btn-primary flex items-center gap-2"><Plus size={16} /> Publicar</Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
      ) : supplies.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Package size={48} className="mx-auto mb-3 opacity-40" />
          <p className="text-lg mb-2">Aún no has publicado nada</p>
          <Link to="/publish" className="btn-primary mt-4 inline-flex items-center gap-2"><Plus size={16} /> Crear publicación</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {supplies.map((s) => <SupplyCard key={s.id} supply={s} />)}
        </div>
      )}
    </div>
  );
}
