import { useEffect, useState } from 'react';
import api from '../api';
import Layout from '../components/Layout';

const empty = { UserName: '', Password: '', EmpID: '' };

export default function Users() {
  const [list, setList] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/users').then(r => setList(r.data));
  useEffect(() => {
    load();
    api.get('/employees').then(r => setEmployees(r.data));
  }, []);

  const notify = m => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/users/${editing}`, form); notify('User updated'); }
      else { await api.post('/users', form); notify('User created'); }
      setForm(empty); setEditing(null); load();
    } catch (err) { notify(err.response?.data?.message || 'Error'); }
  };

  const handleEdit = u => { setEditing(u.UserID); setForm({ UserName: u.UserName, Password: '', EmpID: u.EmpID || '' }); };

  const handleDelete = async id => {
    if (!confirm('Delete this user?')) return;
    try { await api.delete(`/users/${id}`); load(); notify('Deleted'); }
    catch (err) { notify(err.response?.data?.message || 'Error'); }
  };

  const inputCls = 'w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none';

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">System Users</h2>
      {msg && <div className="bg-blue-50 text-blue-700 border border-blue-200 rounded px-3 py-2 mb-4 text-sm">{msg}</div>}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-white rounded-xl shadow p-5">
            <h3 className="font-semibold text-gray-700 mb-4">{editing ? 'Edit User' : 'Add User'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Username</label>
                <input className={inputCls} value={form.UserName} onChange={e => setForm({ ...form, UserName: e.target.value })} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Password {editing && <span className="text-gray-400 font-normal">(leave blank to keep)</span>}
                </label>
                <input type="password" className={inputCls} value={form.Password}
                  onChange={e => setForm({ ...form, Password: e.target.value })} required={!editing} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Linked Employee</label>
                <select className={inputCls} value={form.EmpID} onChange={e => setForm({ ...form, EmpID: e.target.value })}>
                  <option value="">— None —</option>
                  {employees.map(e => (
                    <option key={e.EmpID} value={e.EmpID}>{e.EmpFirstName} {e.EmpLastName}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition">
                  {editing ? 'Update' : 'Add'}
                </button>
                {editing && (
                  <button type="button" onClick={() => { setEditing(null); setForm(empty); }}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-300 transition">Cancel</button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Username</th>
                  <th className="px-4 py-3 text-left">Linked Employee</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((u, i) => (
                  <tr key={u.UserID} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2">{i + 1}</td>
                    <td className="px-4 py-2 font-medium">{u.UserName}</td>
                    <td className="px-4 py-2">{u.EmpFirstName ? `${u.EmpFirstName} ${u.EmpLastName}` : '—'}</td>
                    <td className="px-4 py-2 flex gap-2">
                      <button onClick={() => handleEdit(u)} className="text-blue-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => handleDelete(u.UserID)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </td>
                  </tr>
                ))}
                {!list.length && <tr><td colSpan={4} className="px-4 py-4 text-center text-gray-400">No users found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
