import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { suppliesAPI } from '../services/api';
import SupplyCard from '../components/SupplyCard';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const CATEGORIES = [
  { value: '', label: 'Todas' }, { value: 'ortopedico', label: 'Ortopédico' },
  { value: 'rehabilitacion', label: 'Rehabilitación' }, { value: 'diagnostico', label: 'Diagnóstico' },
  { value: 'protesis', label: 'Prótesis' }, { value: 'mobiliario', label: 'Mobiliario' },
  { value: 'consumibles', label: 'Consumibles' }, { value: 'sangre', label: 'Sangre' },
  { value: 'otro', label: 'Otros' },
];

export default function Supplies() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [supplies, setSupplies] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    category: searchParams.get('category') || '',
    supply_type: searchParams.get('supply_type') || '',
    is_urgent: searchParams.get('is_urgent') || '',
    city: '',
    sort_by: 'created_at',
    order: 'desc',
  });

  const fetchSupplies = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 12 };
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await suppliesAPI.list(params);
      setSupplies(res.data.items);
      setTotal(res.data.total);
      setPages(res.data.pages);
      setPage(p);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSupplies(); }, []);

  const handleSearch = (e) => {
    e?.preventDefault();
    fetchSupplies(1);
  };

  const clearFilters = () => {
    setFilters({ query: '', category: '', supply_type: '', is_urgent: '', city: '', sort_by: 'created_at', order: 'desc' });
    setTimeout(() => fetchSupplies(1), 0);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Buscar Insumos Médicos</h1>
        <p className="text-gray-500 text-sm mt-1">{total} insumos disponibles</p>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar por nombre, marca..." className="input-field pl-11"
            value={filters.query} onChange={(e) => setFilters({ ...filters, query: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary">Buscar</button>
        <button type="button" onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary flex items-center gap-2">
          <SlidersHorizontal size={16} />
          <span className="hidden sm:inline">Filtros</span>
        </button>
      </form>

      {/* Filters */}
      {showFilters && (
        <div className="card p-4 mb-6 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Categoría</label>
              <select className="input-field text-sm" value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Tipo</label>
              <select className="input-field text-sm" value={filters.supply_type}
                onChange={(e) => setFilters({ ...filters, supply_type: e.target.value })}>
                <option value="">Todos</option>
                <option value="donacion">Donación</option>
                <option value="venta">Venta</option>
                <option value="intercambio">Intercambio</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Ciudad</label>
              <input type="text" className="input-field text-sm" placeholder="Ej: CDMX"
                value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Ordenar por</label>
              <select className="input-field text-sm" value={filters.sort_by}
                onChange={(e) => setFilters({ ...filters, sort_by: e.target.value })}>
                <option value="created_at">Más recientes</option>
                <option value="price">Precio</option>
                <option value="views_count">Más vistos</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={handleSearch} className="btn-primary text-xs">Aplicar filtros</button>
            <button onClick={clearFilters} className="btn-secondary text-xs flex items-center gap-1">
              <X size={14} /> Limpiar
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : supplies.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">No se encontraron insumos</p>
          <p className="text-sm">Intenta ajustar los filtros de búsqueda</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {supplies.map((s) => <SupplyCard key={s.id} supply={s} />)}
          </div>
          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} onClick={() => fetchSupplies(i + 1)}
                  className={`w-10 h-10 rounded-xl text-sm font-medium transition-all
                    ${page === i + 1 ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
