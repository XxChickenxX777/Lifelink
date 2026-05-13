import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-gray-50/50">
      <Navbar />
      <main className={`pt-20 ${user ? 'pb-20 md:pb-6' : 'pb-6'} px-4 sm:px-6 max-w-7xl mx-auto`}>
        {children}
      </main>
    </div>
  );
}
