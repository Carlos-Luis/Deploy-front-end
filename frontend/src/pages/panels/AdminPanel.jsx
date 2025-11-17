import { useState, useEffect } from 'react';
import { userService, patientService } from '../../services/api';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUserForm, setShowUserForm] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'medico'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersData, patientsData] = await Promise.all([
        userService.list(),
        patientService.list()
      ]);
      setUsers(usersData);
      setPatients(patientsData);
    } catch (error) {
      alert('Error al cargar datos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await userService.create(newUser);
      alert('Usuario creado exitosamente');
      setNewUser({ name: '', email: '', password: '', role: 'medico' });
      setShowUserForm(false);
      loadData();
    } catch (error) {
      alert('Error al crear usuario: ' + error.message);
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div>
      <div className="panel-header">
        <h2>Panel de Administrador</h2>
        <p>Gestión completa del sistema</p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Usuarios ({users.length})</h3>
          <button className="btn-small btn-success" onClick={() => setShowUserForm(!showUserForm)}>
            {showUserForm ? 'Cancelar' : '+ Nuevo Usuario'}
          </button>
        </div>

        {showUserForm && (
          <form onSubmit={handleCreateUser} style={{ marginTop: '20px', padding: '20px', background: '#f8f9fa', borderRadius: '5px' }}>
            <div className="form-inline">
              <input
                type="text"
                placeholder="Nombre"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                required
              />
            </div>
            <div className="form-inline">
              <input
                type="password"
                placeholder="Contraseña"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                required
              />
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                <option value="admin">Admin</option>
                <option value="recepcionista">Recepcionista</option>
                <option value="medico">Médico</option>
              </select>
            </div>
            <button type="submit" className="btn-small btn-success">Crear Usuario</button>
          </form>
        )}

        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Fecha Creación</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td><span className="role-badge">{user.role}</span></td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Pacientes Registrados ({patients.length})</h3>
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
              <tr><td colSpan="4" className="empty-state">No hay pacientes registrados</td></tr>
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
    </div>
  );
}
