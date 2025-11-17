import { useState, useEffect } from 'react';
import { patientService, appointmentService, userService } from '../../services/api';

export default function RecepcionistaPanel() {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  
  const [newPatient, setNewPatient] = useState({
    fullname: '',
    ci: '',
    birthDate: '',
    phone: ''
  });

  const [newAppointment, setNewAppointment] = useState({
    patient: '',
    doctor: '',
    scheduledAt: '',
    motivo: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [patientsData, appointmentsData, usersData] = await Promise.all([
        patientService.list(),
        appointmentService.list(),
        userService.list()
      ]);
      setPatients(patientsData);
      setAppointments(appointmentsData);
      setDoctors(usersData.filter(u => u.role === 'medico'));
    } catch (error) {
      alert('Error al cargar datos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    try {
      // Convertir fecha a formato ISO si es necesario
      const patientData = {
        ...newPatient,
        birthDate: newPatient.birthDate.includes('T') 
          ? newPatient.birthDate 
          : new Date(newPatient.birthDate).toISOString()
      };
      
      console.log('Creando paciente:', patientData);
      const response = await patientService.create(patientData);
      console.log('Paciente creado:', response);
      
      alert('Paciente registrado exitosamente');
      
      // Recargar solo pacientes ANTES de limpiar el formulario
      const patientsData = await patientService.list();
      console.log('Pacientes actualizados:', patientsData);
      setPatients([...patientsData]); // Forzar nueva referencia del array
      
      // Limpiar formulario al final
      setNewPatient({ fullname: '', ci: '', birthDate: '', phone: '' });
      setShowPatientForm(false);
    } catch (error) {
      console.error('Error completo:', error);
      alert('Error al registrar paciente: ' + error.message);
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    try {
      // Convertir fecha a formato ISO
      const appointmentData = {
        ...newAppointment,
        scheduledAt: new Date(newAppointment.scheduledAt).toISOString()
      };
      
      await appointmentService.create(appointmentData);
      alert('Cita creada exitosamente');
      setNewAppointment({ patient: '', doctor: '', scheduledAt: '', motivo: '' });
      setShowAppointmentForm(false);
      
      // Recargar solo citas
      const appointmentsData = await appointmentService.list();
      setAppointments(appointmentsData);
    } catch (error) {
      alert('Error al crear cita: ' + error.message);
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div>
      <div className="panel-header">
        <h2>Panel de Recepcionista</h2>
        <p>Gestión de pacientes y citas</p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Pacientes ({patients.length})</h3>
          <button className="btn-small btn-success" onClick={() => setShowPatientForm(!showPatientForm)}>
            {showPatientForm ? 'Cancelar' : '+ Nuevo Paciente'}
          </button>
        </div>

        {showPatientForm && (
          <form onSubmit={handleCreatePatient} style={{ marginTop: '20px', padding: '20px', background: '#f8f9fa', borderRadius: '5px' }}>
            <div className="form-inline">
              <input
                type="text"
                placeholder="Nombre completo"
                value={newPatient.fullname}
                onChange={(e) => setNewPatient({ ...newPatient, fullname: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="CI"
                value={newPatient.ci}
                onChange={(e) => setNewPatient({ ...newPatient, ci: e.target.value })}
                required
              />
            </div>
            <div className="form-inline">
              <input
                type="date"
                value={newPatient.birthDate}
                onChange={(e) => setNewPatient({ ...newPatient, birthDate: e.target.value })}
                required
              />
              <input
                type="tel"
                placeholder="Teléfono"
                value={newPatient.phone}
                onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-small btn-success">Registrar Paciente</button>
          </form>
        )}

        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>CI</th>
              <th>Teléfono</th>
              <th>Fecha Nacimiento</th>
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 ? (
              <tr><td colSpan="4" className="empty-state">No hay pacientes</td></tr>
            ) : (
              patients.map(patient => (
                <tr key={patient._id}>
                  <td>{patient.fullname}</td>
                  <td>{patient.ci}</td>
                  <td>{patient.phone}</td>
                  <td>{new Date(patient.birthDate).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Citas ({appointments.length})</h3>
          <button className="btn-small btn-success" onClick={() => setShowAppointmentForm(!showAppointmentForm)}>
            {showAppointmentForm ? 'Cancelar' : '+ Nueva Cita'}
          </button>
        </div>

        {showAppointmentForm && (
          <form onSubmit={handleCreateAppointment} style={{ marginTop: '20px', padding: '20px', background: '#f8f9fa', borderRadius: '5px' }}>
            <div className="form-inline">
              <select
                value={newAppointment.patient}
                onChange={(e) => setNewAppointment({ ...newAppointment, patient: e.target.value })}
                required
              >
                <option value="">Seleccionar Paciente</option>
                {patients.map(p => (
                  <option key={p._id} value={p._id}>{p.fullname}</option>
                ))}
              </select>
              <select
                value={newAppointment.doctor}
                onChange={(e) => setNewAppointment({ ...newAppointment, doctor: e.target.value })}
                required
              >
                <option value="">Seleccionar Médico</option>
                {doctors.map(d => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="form-inline">
              <input
                type="datetime-local"
                value={newAppointment.scheduledAt}
                onChange={(e) => setNewAppointment({ ...newAppointment, scheduledAt: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Motivo de la consulta"
                value={newAppointment.motivo}
                onChange={(e) => setNewAppointment({ ...newAppointment, motivo: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-small btn-success">Crear Cita</button>
          </form>
        )}

        <table className="table">
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Fecha</th>
              <th>Motivo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr><td colSpan="5" className="empty-state">No hay citas programadas</td></tr>
            ) : (
              appointments.map(apt => (
                <tr key={apt._id}>
                  <td>{apt.patient?.fullname || 'N/A'}</td>
                  <td>{apt.doctor?.name || 'N/A'}</td>
                  <td>{new Date(apt.scheduledAt).toLocaleString()}</td>
                  <td>{apt.motivo}</td>
                  <td>{apt.estado}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
