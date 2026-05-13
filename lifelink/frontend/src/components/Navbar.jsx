import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../services/api';
import {
  Menu, X, Heart, Bell, MessageCircle, Search, Plus, User,
  LogOut, LayoutDashboard, Package, ChevronDown, Home
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (user) {
      notificationsAPI.getUnreadCount()
        .then((r) => setUnread(r.data.count))
        .catch(() => {});
      const interval = setInterval(() => {
        notificationsAPI.getUnreadCount()
          .then((r) => setUnread(r.data.count))
          .catch(() => {});
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/', label: 'Inicio', icon: Home },
    { to: '/supplies', label: 'Insumos', icon: Search },
    { to: '/publish', label: 'Publicar', icon: Plus },
    { to: '/messages', label: 'Mensajes', icon: MessageCircle },
  ];

  return (
    <>
      {/* Desktop & Mobile Top Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-medical-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">L</span>
              </div>
              <span className="font-bold text-lg text-gray-900 hidden sm:block">
                Life<span className="text-primary-600">Link</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
                    ${isActive(to)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <Link to="/favorites" className="p-2 rounded-xl text-gray-500 hover:bg-gray-50 hidden sm:flex">
                    <Heart size={20} />
                  </Link>
                  <Link to="/notifications" className="p-2 rounded-xl text-gray-500 hover:bg-gray-50 relative">
                    <Bell size={20} />
                    {unread > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-accent-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </Link>

                  {/* Profile dropdown */}
                  <div className="relative hidden md:block">
                    <button
                      onClick={() => setProfileOpen(!profileOpen)}
                      className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50 transition-all"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center overflow-hidden">
                        {user.avatar_url ? (
                          <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User size={16} className="text-primary-600" />
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-700 max-w-[100px] truncate">{user.full_name?.split(' ')[0]}</span>
                      <ChevronDown size={14} className={`text-gray-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {profileOpen && (
                      <>
                        <div className="fixed inset-0" onClick={() => setProfileOpen(false)} />
                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 animate-fade-in">
                          <div className="px-4 py-2 border-b border-gray-50">
                            <p className="text-sm font-semibold text-gray-900">{user.full_name}</p>
                            <p className="text-xs text-gray-500">@{user.username}</p>
                          </div>
                          <Link to="/profile" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <User size={16} /> Mi Perfil
                          </Link>
                          <Link to="/my-supplies" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <Package size={16} /> Mis Publicaciones
                          </Link>
                          <Link to="/requests" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <MessageCircle size={16} /> Solicitudes
                          </Link>
                          {user.role === 'admin' && (
                            <Link to="/admin" onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                              <LayoutDashboard size={16} /> Panel Admin
                            </Link>
                          )}
                          <hr className="my-1 border-gray-100" />
                          <button onClick={() => { logout(); navigate('/login'); setProfileOpen(false); }}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-accent-600 hover:bg-accent-50 w-full">
                            <LogOut size={16} /> Cerrar Sesión
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Mobile menu toggle */}
                  <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-xl hover:bg-gray-50">
                    {menuOpen ? <X size={22} /> : <Menu size={22} />}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="btn-secondary text-xs sm:text-sm">Iniciar Sesión</Link>
                  <Link to="/register" className="btn-primary text-xs sm:text-sm">Registrarse</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {menuOpen && user && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="absolute top-16 left-0 right-0 bg-white border-b border-gray-100 shadow-lg animate-slide-up">
            <div className="p-4 space-y-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                    ${isActive(to) ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <Icon size={18} /> {label}
                </Link>
              ))}
              <hr className="my-2 border-gray-100" />
              <Link to="/profile" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                <User size={18} /> Mi Perfil
              </Link>
              <Link to="/my-supplies" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                <Package size={18} /> Mis Publicaciones
              </Link>
              <Link to="/requests" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                <MessageCircle size={18} /> Solicitudes
              </Link>
              <Link to="/favorites" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                <Heart size={18} /> Favoritos
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                  <LayoutDashboard size={18} /> Panel Admin
                </Link>
              )}
              <button onClick={() => { logout(); navigate('/login'); setMenuOpen(false); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-accent-600 hover:bg-accent-50 w-full">
                <LogOut size={18} /> Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation - Mobile Only */}
      {user && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-gray-100 md:hidden">
          <div className="flex items-center justify-around h-16 px-2">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all
                  ${isActive(to) ? 'text-primary-600' : 'text-gray-400'}`}>
                <Icon size={20} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            ))}
            <Link to="/notifications"
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all relative
                ${isActive('/notifications') ? 'text-primary-600' : 'text-gray-400'}`}>
              <Bell size={20} />
              {unread > 0 && (
                <span className="absolute top-0 right-1 w-4 h-4 bg-accent-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
              <span className="text-[10px] font-medium">Alertas</span>
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
