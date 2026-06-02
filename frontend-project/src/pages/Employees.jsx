import { useEffect, useState } from 'react';
import api from '../api';
import Layout from '../components/Layout';

const STATUSES = ['active', 'on leave', 'left', 'blacklisted', 'deceased', 'on mission'];
const empty = { EmpFirstName: '', EmpLastName: '', EmpGender: 'Male', EmpDateOfBirth: '', EmpEmail: '', EmpTelephone: '', EmpAddress: '', EmpHireDate: '', EmpStatus: 'active', DepartmentID: '', PositionID: '' };

const fmtDate = iso => iso ? new Intl.DateTimeFormat(navigator.language, { dateStyle: 'medium' }).format(new Date(iso)) : '—';

const statusColor = {
  active: 'bg-green-100 text-green-700',
  'on leave': 'bg-yellow-100 text-yellow-700',
  left: 'bg-gray-100 text-gray-600',
  blacklisted: 'bg-red-100 text-red-700',
  deceased: 'bg-gray-200 text-gray-500',
  'on mission': 'bg-blue-100 text-blue-700',
};

export default function Employees() {
  const [list, setList] = useState([]);
  const [depts, setDepts] = useState([]);
  const [positions, setPositions] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState({ text: '', type: 'blue' });

  const load = (q = '') => api.get(`/employees${q ? `?search=${encodeURIComponent(q)}` : ''}`).then(r => setList(r.data));

  useEffect(() => {
    load();
    api.get('/departments').then(r => setDepts(r.data));
    api.get('/positions').then(r => setPositions(r.data));
  }, []);

  const notify = (text, type = 'blue') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: 'blue' }), 3000); };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/employees/${editing}`, form); notify('Employee updated'); }
      else { await api.post('/employees', form); notify('Employee added'); }
      setForm(empty); setEditing(null); load();
    } catch (err) { notify(err.response?.data?.message || 'Error', 'red'); }
  };

  const handleEdit = emp => {
    setEditing(emp.EmpID);
    setForm({
      EmpFirstName: emp.EmpFirstName, EmpLastName: emp.EmpLastName, EmpGender: emp.EmpGender,
      EmpDateOfBirth: emp.EmpDateOfBirth?.slice(0, 10), EmpEmail: emp.EmpEmail,
      EmpTelephone: emp.EmpTelephone || '', EmpAddress: emp.EmpAddress || '',
      EmpHireDate: emp.EmpHireDate?.slice(0, 10), EmpStatus: emp.EmpStatus,
      DepartmentID: emp.DepartmentID || '', PositionID: emp.PositionID || '',
    });
  };

  const handleDelete = async id => {
    if (!confirm('Delete this employee?')) return;
    try { await api.delete(`/employees/${id}`); load(search); notify('Deleted'); }
    catch (err) { notify(err.response?.data?.message || 'Cannot delete', 'red'); }
  };

  const handleSearch = e => { setSearch(e.target.value); load(e.target.value); };

  const inputCls = 'w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none';

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Employees</h2>
      {msg.text && (
        <div className={`rounded px-3 py-2 mb-4 text-sm border ${msg.type === 'red' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
          {msg.text}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-white rounded-xl shadow p-5">
            <h3 className="font-semibold text-gray-700 mb-4">{editing ? 'Edit Employee' : 'Add Employee'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              {[['EmpFirstName','First Name',true],['EmpLastName','Last Name',true],['EmpEmail','Email',true],['EmpTelephone','Telephone',false],['EmpAddress','Address',false]].map(([k,l,req]) => (
                <div key={k}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{l}</label>
                  <input className={inputCls} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} required={req} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
                <select className={inputCls} value={form.EmpGender} onChange={e => setForm({ ...form, EmpGender: e.target.value })}>
                  {['Male','Female','Other'].map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select className={inputCls} value={form.EmpStatus} onChange={e => setForm({ ...form, EmpStatus: e.target.value })}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date of Birth</label>
                <input type="date" className={inputCls} value={form.EmpDateOfBirth} onChange={e => setForm({ ...form, EmpDateOfBirth: e.target.value })} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Hire Date</label>
                <input type="date" className={inputCls} value={form.EmpHireDate} onChange={e => setForm({ ...form, EmpHireDate: e.target.value })} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                <select className={inputCls} value={form.DepartmentID} onChange={e => setForm({ ...form, DepartmentID: e.target.value })}>
                  <option value="">— Select —</option>
                  {depts.map(d => <option key={d.DepartmentID} value={d.DepartmentID}>{d.DepartmentName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Position</label>
                <select className={inputCls} value={form.PositionID} onChange={e => setForm({ ...form, PositionID: e.target.value })}>
                  <option value="">— Select —</option>
                  {positions.map(p => <option key={p.PositionID} value={p.PositionID}>{p.PosName}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition">
                  {editing ? 'Update' : 'Save'}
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
          <div className="mb-3">
            <input placeholder="Search by name or email…"
              className="border rounded-lg px-3 py-2 text-sm w-full sm:w-72 focus:ring-2 focus:ring-blue-400 focus:outline-none"
              value={search} onChange={handleSearch} />
          </div>
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  {['#','Name','Gender','Email','Hire Date','Department','Position','Status','Actions'].map(h => (
                    <th key={h} className="px-3 py-3 text-left whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((e, i) => (
                  <tr key={e.EmpID} className={`border-t hover:bg-gray-50 ${editing === e.EmpID ? 'bg-blue-50' : ''}`}>
                    <td className="px-3 py-2">{i + 1}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{e.EmpFirstName} {e.EmpLastName}</td>
                    <td className="px-3 py-2">{e.EmpGender}</td>
                    <td className="px-3 py-2">{e.EmpEmail}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{fmtDate(e.EmpHireDate)}</td>
                    <td className="px-3 py-2">{e.DepartmentName || '—'}</td>
                    <td className="px-3 py-2">{e.PosName || '—'}</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[e.EmpStatus] || ''}`}>{e.EmpStatus}</span>
                    </td>
                    <td className="px-3 py-2 flex gap-2 whitespace-nowrap">
                      <button onClick={() => handleEdit(e)} className="text-blue-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => handleDelete(e.EmpID)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </td>
                  </tr>
                ))}
                {!list.length && <tr><td colSpan={9} className="px-4 py-6 text-center text-gray-400">No employees found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
