import { lazy, Suspense } from 'react';
import { authService } from '../services/api';
import Navbar from '../components/Navbar';

// Lazy loading de paneles por rol
const AdminPanel = lazy(() => import('./panels/AdminPanel'));
const RecepcionistaPanel = lazy(() => import('./panels/RecepcionistaPanel'));
const MedicoPanel = lazy(() => import('./panels/MedicoPanel'));

export default function Dashboard() {
  const user = authService.getUser();

  const renderPanel = () => {
    switch (user?.role) {
      case 'admin':
        return <AdminPanel />;
      case 'recepcionista':
        return <RecepcionistaPanel />;
      case 'medico':
        return <MedicoPanel />;
      default:
        return <div>Rol no reconocido</div>;
    }
  };

  return (
    <div className="dashboard">
      <Navbar />
      <div className="main-content">
        <Suspense fallback={<div className="loading">Cargando...</div>}>
          {renderPanel()}
        </Suspense>
      </div>
    </div>
  );
}
