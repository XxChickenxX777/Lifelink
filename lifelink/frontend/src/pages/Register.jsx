import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: '', username: '', password: '', full_name: '', phone: '', role: 'solicitante'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.username || !form.password || !form.full_name) {
      return toast.error('Completa todos los campos obligatorios');
    }
    if (form.password.length < 6) return toast.error('La contraseña debe tener al menos 6 caracteres');

    setLoading(true);
    try {
      await register(form);
      toast.success('¡Registro exitoso! Inicia sesión');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-600 to-medical-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">L</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Crear Cuenta</h1>
          <p className="text-gray-500 text-sm mt-1">Únete a la comunidad LifeLink</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre completo *</label>
            <input type="text" className="input-field" placeholder="María García" value={form.full_name} onChange={set('full_name')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Correo electrónico *</label>
            <input type="email" className="input-field" placeholder="correo@ejemplo.com" value={form.email} onChange={set('email')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre de usuario *</label>
            <input type="text" className="input-field" placeholder="mi_usuario" value={form.username} onChange={set('username')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Contraseña *</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} className="input-field pr-11" placeholder="Mínimo 6 caracteres"
                value={form.password} onChange={set('password')} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Teléfono</label>
            <input type="tel" className="input-field" placeholder="55 1234 5678" value={form.phone} onChange={set('phone')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">¿Qué necesitas hacer?</label>
            <select className="input-field" value={form.role} onChange={set('role')}>
              <option value="solicitante">Busco insumos médicos</option>
              <option value="donante">Quiero donar / vender insumos</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><UserPlus size={18} /> Crear Cuenta</>
            )}
          </button>

          <p className="text-center text-sm text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">Inicia sesión</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
