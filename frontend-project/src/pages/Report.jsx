import { useState } from 'react';
import api from '../api';
import Layout from '../components/Layout';

const STATUSES = [
  { value: 'active', label: 'Active Employees', color: 'bg-green-600', badge: 'bg-green-100 text-green-700' },
  { value: 'on leave', label: 'Employees On Leave', color: 'bg-yellow-500', badge: 'bg-yellow-100 text-yellow-700' },
  { value: 'on mission', label: 'Employees On Mission', color: 'bg-sky-500', badge: 'bg-sky-100 text-sky-700' },
  { value: 'left', label: 'Employees Who Left', color: 'bg-gray-500', badge: 'bg-gray-100 text-gray-600' },
  { value: 'blacklisted', label: 'Blacklisted Employees', color: 'bg-red-600', badge: 'bg-red-100 text-red-700' },
  { value: 'deceased', label: 'Deceased Employees', color: 'bg-gray-700', badge: 'bg-gray-200 text-gray-500' },
];

const fmtDate = iso => iso ? new Intl.DateTimeFormat(navigator.language, { dateStyle: 'medium' }).format(new Date(iso)) : '—';
const fmtNow = () => new Intl.DateTimeFormat(navigator.language, { dateStyle: 'full', timeStyle: 'short' }).format(new Date());

export default function Report() {
  const [selectedStatus, setSelectedStatus] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!selectedStatus) return;
    setLoading(true); setError(''); setData(null);
    try {
      const r = await api.get(`/reports/by-status?status=${encodeURIComponent(selectedStatus)}`);
      setData(r.data);
      setGenerated(fmtNow());
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const statusMeta = STATUSES.find(s => s.value === selectedStatus);
  const depts = data ? Object.entries(data.byDepartment) : [];

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Employee Status Report</h2>
          <p className="text-sm text-gray-500">Select a status to generate a report</p>
        </div>
        {data && (
          <button onClick={() => window.print()}
            className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition print:hidden">
            Print Report
          </button>
        )}
      </div>

      {/* Filter Panel */}
      <div className="bg-white rounded-xl shadow p-5 mb-6 flex flex-col sm:flex-row gap-4 items-end print:hidden">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Employee Status</label>
          <select
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={selectedStatus}
            onChange={e => { setSelectedStatus(e.target.value); setData(null); }}
          >
            <option value="">— Select a status —</option>
            {STATUSES.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleGenerate}
          disabled={!selectedStatus || loading}
          className="bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition disabled:opacity-50"
        >
          {loading ? 'Generating…' : 'Generate Report'}
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 border border-red-200 rounded px-4 py-3 mb-4 text-sm">{error}</div>}

      {/* Report Output */}
      {data && (
        <>
          {/* Report Header */}
          <div className={`${statusMeta?.color || 'bg-blue-700'} text-white rounded-xl px-6 py-4 mb-6`}>
            <div className="text-lg font-bold">{statusMeta?.label} — Report</div>
            <div className="text-sm opacity-80 mt-0.5">Generated: {generated}</div>
            <div className="mt-3 text-4xl font-bold">{data.total}
              <span className="text-base font-normal opacity-80 ml-2">
                {data.total === 1 ? 'employee' : 'employees'} found
              </span>
            </div>
          </div>

          {depts.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400">
              No employees with status <strong>"{selectedStatus}"</strong> found.
            </div>
          ) : (
            depts.map(([dept, employees]) => (
              <div key={dept} className="bg-white rounded-xl shadow mb-5 overflow-hidden">
                <div className="bg-gray-800 text-white px-4 py-2 flex justify-between items-center">
                  <span className="font-semibold">{dept}</span>
                  <span className="text-sm bg-white/20 rounded-full px-3 py-0.5">{employees.length} employee{employees.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        {['#', 'Full Name', 'Gender', 'Position', 'Email', 'Telephone', 'Hire Date'].map(h => (
                          <th key={h} className="px-3 py-2 text-left whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((e, i) => (
                        <tr key={e.EmpID} className="border-t hover:bg-gray-50">
                          <td className="px-3 py-2">{i + 1}</td>
                          <td className="px-3 py-2 whitespace-nowrap font-medium">{e.EmpFirstName} {e.EmpLastName}</td>
                          <td className="px-3 py-2">{e.EmpGender}</td>
                          <td className="px-3 py-2">{e.PosName || '—'}</td>
                          <td className="px-3 py-2">{e.EmpEmail}</td>
                          <td className="px-3 py-2">{e.EmpTelephone || '—'}</td>
                          <td className="px-3 py-2 whitespace-nowrap">{fmtDate(e.EmpHireDate)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan={7} className="px-3 py-2 text-xs text-gray-500 text-right">
                          Subtotal: {employees.length} employee{employees.length !== 1 ? 's' : ''}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ))
          )}

          {/* Grand Total Footer */}
          {depts.length > 0 && (
            <div className="bg-gray-800 text-white rounded-xl px-5 py-3 flex justify-between items-center">
              <span className="font-semibold">Grand Total</span>
              <span className="text-lg font-bold">{data.total} employee{data.total !== 1 ? 's' : ''}</span>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
