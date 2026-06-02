import { useEffect, useState } from 'react';
import api from '../api';
import Layout from '../components/Layout';

export default function Departments() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ DepartmentName: '' });
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/departments').then(r => setList(r.data));
  useEffect(() => { load(); }, []);

  const notify = m => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/departments/${editing}`, form); notify('Department updated'); }
      else { await api.post('/departments', form); notify('Department added'); }
      setForm({ DepartmentName: '' }); setEditing(null); load();
    } catch (err) { notify(err.response?.data?.message || 'Error'); }
  };

  const handleEdit = d => { setEditing(d.DepartmentID); setForm({ DepartmentName: d.DepartmentName }); };

  const handleDelete = async id => {
    if (!confirm('Delete this department?')) return;
    try { await api.delete(`/departments/${id}`); load(); notify('Deleted'); }
    catch (err) { notify(err.response?.data?.message || 'Cannot delete'); }
  };

  const filtered = list.filter(d => d.DepartmentName.toLowerCase().includes(search.toLowerCase()));

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Departments</h2>
      {msg && <div className="bg-blue-50 text-blue-700 border border-blue-200 rounded px-3 py-2 mb-4 text-sm">{msg}</div>}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-white rounded-xl shadow p-5">
            <h3 className="font-semibold text-gray-700 mb-4">{editing ? 'Edit Department' : 'Add Department'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
                <input
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={form.DepartmentName}
                  onChange={e => setForm({ DepartmentName: e.target.value })}
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition">
                  {editing ? 'Update' : 'Add'}
                </button>
                {editing && (
                  <button type="button" onClick={() => { setEditing(null); setForm({ DepartmentName: '' }); }}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-300 transition">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 min-w-0">
          <div className="mb-3">
            <input placeholder="Search departments…"
              className="border rounded-lg px-3 py-2 text-sm w-full sm:w-64 focus:ring-2 focus:ring-blue-400 focus:outline-none"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Department Name</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d, i) => (
                  <tr key={d.DepartmentID} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2">{i + 1}</td>
                    <td className="px-4 py-2">{d.DepartmentName}</td>
                    <td className="px-4 py-2 flex gap-2">
                      <button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => handleDelete(d.DepartmentID)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={3} className="px-4 py-4 text-center text-gray-400">No departments found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
