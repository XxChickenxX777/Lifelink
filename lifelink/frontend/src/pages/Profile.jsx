import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import { Save, Camera, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || '', phone: user?.phone || '', bio: user?.bio || '',
    address: user?.address || '', city: user?.city || '', state: user?.state || '',
    blood_type: user?.blood_type || '', is_blood_donor: user?.is_blood_donor || false,
  });

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = { ...form };
      if (!data.blood_type) delete data.blood_type;
      const res = await usersAPI.updateProfile(data);
      updateUser(res.data);
      toast.success('Perfil actualizado');
    } catch (err) {
      toast.error('Error al actualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await usersAPI.uploadAvatar(file);
      updateUser(res.data);
      toast.success('Foto actualizada');
    } catch (err) {
      toast.error('Error al subir foto');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mi Perfil</h1>

      {/* Avatar */}
      <div className="card p-6 mb-6 flex items-center gap-4">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center overflow-hidden">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <User size={32} className="text-primary-600" />
            )}
          </div>
          <label className="absolute -bottom-1 -right-1 p-1.5 bg-primary-600 rounded-lg cursor-pointer hover:bg-primary-700 transition-colors">
            <Camera size={14} className="text-white" />
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
          </label>
        </div>
        <div>
          <p className="font-semibold text-gray-900">{user?.full_name}</p>
          <p className="text-sm text-gray-500">@{user?.username}</p>
          <p className="text-xs text-gray-400 mt-1">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 text-sm">Información personal</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre completo</label>
              <input type="text" className="input-field" value={form.full_name} onChange={set('full_name')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Teléfono</label>
              <input type="tel" className="input-field" value={form.phone} onChange={set('phone')} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Biografía</label>
            <textarea className="input-field resize-none h-20" value={form.bio} onChange={set('bio')} placeholder="Cuéntanos sobre ti..." />
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 text-sm">Ubicación</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Ciudad</label>
              <input type="text" className="input-field" value={form.city} onChange={set('city')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
              <input type="text" className="input-field" value={form.state} onChange={set('state')} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Dirección</label>
            <input type="text" className="input-field" value={form.address} onChange={set('address')} />
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 text-sm">Donación de sangre</h3>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.is_blood_donor} onChange={set('is_blood_donor')} className="w-4 h-4 accent-accent-500" />
            <span className="text-sm text-gray-700">Estoy dispuesto/a a donar sangre</span>
          </label>
          {form.is_blood_donor && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipo de sangre</label>
              <select className="input-field" value={form.blood_type} onChange={set('blood_type')}>
                <option value="">Seleccionar</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={16} /> Guardar Cambios</>}
        </button>
      </form>
    </div>
  );
}
