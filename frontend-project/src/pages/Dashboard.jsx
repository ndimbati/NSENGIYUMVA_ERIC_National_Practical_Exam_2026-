import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Layout from '../components/Layout';

const fmtDate = iso => iso ? new Intl.DateTimeFormat(navigator.language, { dateStyle: 'medium' }).format(new Date(iso)) : '—';

const statusColor = {
  active: 'bg-green-100 text-green-700',
  'on leave': 'bg-yellow-100 text-yellow-700',
  left: 'bg-gray-100 text-gray-600',
  blacklisted: 'bg-red-100 text-red-700',
  deceased: 'bg-gray-200 text-gray-500',
  'on mission': 'bg-blue-100 text-blue-700',
};

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/employees'),
      api.get('/departments'),
      api.get('/positions'),
    ]).then(([emps, depts, pos]) => {
      const employees = emps.data;

      // status breakdown
      const statusBreakdown = employees.reduce((acc, e) => {
        acc[e.EmpStatus] = (acc[e.EmpStatus] || 0) + 1;
        return acc;
      }, {});

      // gender breakdown
      const genderBreakdown = employees.reduce((acc, e) => {
        acc[e.EmpGender] = (acc[e.EmpGender] || 0) + 1;
        return acc;
      }, {});

      // employees per department
      const deptMap = employees.reduce((acc, e) => {
        const d = e.DepartmentName || 'Unassigned';
        acc[d] = (acc[d] || 0) + 1;
        return acc;
      }, {});

      // 5 most recently hired
      const recent = [...employees]
        .sort((a, b) => new Date(b.EmpHireDate) - new Date(a.EmpHireDate))
        .slice(0, 5);

      setData({
        total: employees.length,
        active: statusBreakdown['active'] || 0,
        onLeave: statusBreakdown['on leave'] || 0,
        onMission: statusBreakdown['on mission'] || 0,
        departments: depts.data.length,
        positions: pos.data.length,
        statusBreakdown,
        genderBreakdown,
        deptMap,
        recent,
      });
    });
  }, []);

  if (!data) return <Layout><p className="text-gray-400 animate-pulse">Loading dashboard…</p></Layout>;

  const summaryCards = [
    { label: 'Total Employees', value: data.total, color: 'bg-blue-600', to: '/employees' },
    { label: 'Active', value: data.active, color: 'bg-green-600', to: '/employees' },
    { label: 'On Leave', value: data.onLeave, color: 'bg-yellow-500', to: '/report' },
    { label: 'On Mission', value: data.onMission, color: 'bg-sky-500', to: '/employees' },
    { label: 'Departments', value: data.departments, color: 'bg-purple-600', to: '/departments' },
    { label: 'Positions', value: data.positions, color: 'bg-indigo-600', to: '/positions' },
  ];

  const allStatuses = ['active', 'on leave', 'on mission', 'left', 'blacklisted', 'deceased'];

  return (
    <Layout>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          {new Intl.DateTimeFormat(navigator.language, { dateStyle: 'full' }).format(new Date())}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {summaryCards.map(c => (
          <Link key={c.label} to={c.to}
            className={`${c.color} text-white rounded-xl p-4 shadow hover:opacity-90 transition`}>
            <div className="text-3xl font-bold">{c.value}</div>
            <div className="text-xs mt-1 opacity-90">{c.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

        {/* Status Breakdown */}
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Employee Status Breakdown</h3>
          <div className="space-y-3">
            {allStatuses.map(s => {
              const count = data.statusBreakdown[s] || 0;
              const pct = data.total ? Math.round((count / data.total) * 100) : 0;
              return (
                <div key={s}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600 capitalize">{s}</span>
                    <span className="text-sm font-semibold text-gray-700">{count} <span className="text-gray-400 font-normal">({pct}%)</span></span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="h-2 rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gender Distribution */}
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Gender Distribution</h3>
          <div className="space-y-4">
            {Object.entries(data.genderBreakdown).map(([gender, count]) => {
              const pct = data.total ? Math.round((count / data.total) * 100) : 0;
              const color = gender === 'Male' ? 'bg-blue-500' : gender === 'Female' ? 'bg-pink-500' : 'bg-purple-400';
              return (
                <div key={gender}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-600">{gender}</span>
                    <span className="text-sm font-semibold text-gray-700">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className={`h-3 rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2 text-center">
            {Object.entries(data.genderBreakdown).map(([gender, count]) => (
              <div key={gender} className="bg-gray-50 rounded-lg py-2">
                <div className="text-xl font-bold text-gray-800">{count}</div>
                <div className="text-xs text-gray-500">{gender}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Employees per Department */}
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Employees by Department</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {Object.entries(data.deptMap)
              .sort((a, b) => b[1] - a[1])
              .map(([dept, count]) => {
                const pct = data.total ? Math.round((count / data.total) * 100) : 0;
                return (
                  <div key={dept}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600 truncate">{dept}</span>
                      <span className="text-sm font-semibold text-gray-700 ml-2">{count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="h-2 rounded-full bg-purple-500 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Recent Hires */}
      <div className="bg-white rounded-xl shadow p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-700">Recently Hired Employees</h3>
          <Link to="/employees" className="text-sm text-blue-600 hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                {['Name', 'Department', 'Position', 'Hire Date', 'Status'].map(h => (
                  <th key={h} className="px-4 py-2 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.recent.map(e => (
                <tr key={e.EmpID} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium whitespace-nowrap">{e.EmpFirstName} {e.EmpLastName}</td>
                  <td className="px-4 py-2">{e.DepartmentName || '—'}</td>
                  <td className="px-4 py-2">{e.PosName || '—'}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{fmtDate(e.EmpHireDate)}</td>
                  <td className="px-4 py-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[e.EmpStatus] || ''}`}>
                      {e.EmpStatus}
                    </span>
                  </td>
                </tr>
              ))}
              {!data.recent.length && (
                <tr><td colSpan={5} className="px-4 py-4 text-center text-gray-400">No employees yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
