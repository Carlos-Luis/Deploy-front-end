import { useState, useEffect } from 'react';
import { appointmentService, authService } from '../../services/api';

export default function MedicoPanel() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = authService.getUser();

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const data = await appointmentService.list({ doctorId: user.id });
      setAppointments(data);
    } catch (error) {
      alert('Error al cargar citas: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, estado) => {
    try {
      await appointmentService.updateStatus(id, estado);
      alert('Estado actualizado');
      loadAppointments();
    } catch (error) {
      alert('Error al actualizar estado: ' + error.message);
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  const pendientes = appointments.filter(a => a.estado === 'PROGRAMADO');
  const atendidas = appointments.filter(a => a.estado === 'ATENDIDO');

  return (
    <div>
      <div className="panel-header">
        <h2>Panel de Médico</h2>
        <p>Gestión de mis citas</p>
      </div>

      <div className="card">
        <h3>Citas Pendientes ({pendientes.length})</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Fecha/Hora</th>
              <th>Motivo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pendientes.length === 0 ? (
              <tr><td colSpan="4" className="empty-state">No hay citas pendientes</td></tr>
            ) : (
              pendientes.map(apt => (
                <tr key={apt._id}>
                  <td>
                    <strong>{apt.patient?.fullname || 'N/A'}</strong>
                    <br />
                    <small>CI: {apt.patient?.ci}</small>
                  </td>
                  <td>{new Date(apt.scheduledAt).toLocaleString()}</td>
                  <td>{apt.motivo}</td>
                  <td>
                    <button 
                      className="btn-small btn-success" 
                      onClick={() => handleUpdateStatus(apt._id, 'ATENDIDO')}
                      style={{ marginRight: '5px' }}
                    >
                      Marcar Atendida
                    </button>
                    <button 
                      className="btn-small btn-danger" 
                      onClick={() => handleUpdateStatus(apt._id, 'CANCELADO')}
                    >
                      Cancelar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Historial de Citas Atendidas ({atendidas.length})</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Fecha</th>
              <th>Motivo</th>
            </tr>
          </thead>
          <tbody>
            {atendidas.length === 0 ? (
              <tr><td colSpan="3" className="empty-state">No hay citas atendidas</td></tr>
            ) : (
              atendidas.map(apt => (
                <tr key={apt._id}>
                  <td>{apt.patient?.fullname || 'N/A'}</td>
                  <td>{new Date(apt.scheduledAt).toLocaleString()}</td>
                  <td>{apt.motivo}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
