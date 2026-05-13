import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { suppliesAPI } from '../services/api';
import { Plus, Upload, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateSupply() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', supply_type: 'donacion', category: 'ortopedico',
    condition: 'seminuevo', price: '', city: '', state: '', quantity: 1,
    brand: '', model: '', is_urgent: false,
  });

  const set = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [field]: val });
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files).slice(0, 5 - images.length);
    setImages([...images, ...files]);
  };

  const removeImage = (idx) => setImages(images.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) return toast.error('Título y descripción son obligatorios');
    if (form.description.length < 10) return toast.error('La descripción debe tener al menos 10 caracteres');

    setLoading(true);
    try {
      const data = { ...form };
      data.quantity = parseInt(data.quantity) || 1;
      if (data.price) data.price = parseFloat(data.price);
      else delete data.price;

      const res = await suppliesAPI.create(data);

      if (images.length > 0) {
        await suppliesAPI.uploadImages(res.data.id, images);
      }

      toast.success('¡Publicación creada exitosamente!');
      navigate(`/supplies/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al publicar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Publicar Insumo</h1>
      <p className="text-gray-500 text-sm mb-6">Comparte un insumo médico con la comunidad</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tipo */}
        <div className="card p-6">
          <label className="block text-sm font-semibold text-gray-900 mb-3">Tipo de publicación</label>
          <div className="grid grid-cols-3 gap-2">
            {[['donacion', '🎁 Donación'], ['venta', '💰 Venta'], ['intercambio', '🔄 Intercambio']].map(([val, label]) => (
              <button type="button" key={val} onClick={() => setForm({ ...form, supply_type: val })}
                className={`p-3 rounded-xl text-sm font-medium border-2 transition-all
                  ${form.supply_type === val ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 hover:border-gray-300'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Info básica */}
        <div className="card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Título *</label>
            <input type="text" className="input-field" placeholder="Ej: Silla de ruedas plegable" value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción *</label>
            <textarea className="input-field resize-none h-28" placeholder="Describe el insumo: estado, características, razón de publicación..."
              value={form.description} onChange={set('description')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Categoría</label>
              <select className="input-field" value={form.category} onChange={set('category')}>
                <option value="ortopedico">🦴 Ortopédico</option>
                <option value="rehabilitacion">💪 Rehabilitación</option>
                <option value="diagnostico">🔬 Diagnóstico</option>
                <option value="protesis">🦿 Prótesis</option>
                <option value="mobiliario">🛏️ Mobiliario</option>
                <option value="consumibles">💉 Consumibles</option>
                <option value="sangre">🩸 Sangre</option>
                <option value="otro">📦 Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Condición</label>
              <select className="input-field" value={form.condition} onChange={set('condition')}>
                <option value="nuevo">Nuevo</option>
                <option value="seminuevo">Seminuevo</option>
                <option value="usado_buen_estado">Usado - Buen estado</option>
                <option value="usado">Usado</option>
              </select>
            </div>
          </div>
          {form.supply_type === 'venta' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Precio (MXN)</label>
              <input type="number" className="input-field" placeholder="0.00" min="0" step="0.01" value={form.price} onChange={set('price')} />
            </div>
          )}
        </div>

        {/* Detalles */}
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 text-sm">Detalles adicionales</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Marca</label>
              <input type="text" className="input-field" placeholder="Ej: Ottobock" value={form.brand} onChange={set('brand')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Modelo</label>
              <input type="text" className="input-field" placeholder="Ej: Start M2" value={form.model} onChange={set('model')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Cantidad</label>
              <input type="number" className="input-field" min="1" value={form.quantity} onChange={set('quantity')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Ciudad</label>
              <input type="text" className="input-field" placeholder="Ej: Ciudad de México" value={form.city} onChange={set('city')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
              <input type="text" className="input-field" placeholder="Ej: CDMX" value={form.state} onChange={set('state')} />
            </div>
          </div>
          <label className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
            <input type="checkbox" checked={form.is_urgent} onChange={set('is_urgent')} className="w-4 h-4 accent-amber-500" />
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-600" />
              <span className="text-sm font-medium text-amber-800">Marcar como urgente</span>
            </div>
          </label>
        </div>

        {/* Imágenes */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Imágenes (máx. 5)</h3>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                <img src={URL.createObjectURL(img)} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white hover:bg-black/70">
                  <X size={12} />
                </button>
              </div>
            ))}
            {images.length < 5 && (
              <label className="aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all">
                <Upload size={20} className="text-gray-400" />
                <span className="text-[10px] text-gray-400 mt-1">Subir</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImages} />
              </label>
            )}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <><Plus size={18} /> Publicar Insumo</>
          )}
        </button>
      </form>
    </div>
  );
}
