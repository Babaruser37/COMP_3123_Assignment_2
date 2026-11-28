import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import api, { errorMessage } from '../api';

export default function EmployeeList() {
  const [fields, setFields] = useState({ department: '', position: '' });
  const [filters, setFilters] = useState({});
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await api.get('/emp/employees', { params: filters, signal: controller.signal });
        setEmployees(response.data.data);
      } catch (requestError) {
        if (!axios.isCancel(requestError)) setError(errorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [filters]);

  function search(event) {
    event.preventDefault();
    setFilters({ department: fields.department.trim(), position: fields.position.trim() });
  }

  function clearSearch() {
    setFields({ department: '', position: '' });
    setFilters({});
  }

  return (
    <>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div><p className="eyebrow">YOUR WORKSPACE</p><h1 className="mb-2 text-3xl font-bold">Employees</h1><p className="text-pitch-black-700">View and manage your employee records.</p></div>
        <Link className="button" to="/employees/new">Add employee</Link>
      </div>
      {location.state?.message && <p className="notice" role="status">{location.state.message}</p>}
      <section className="card">
        <h2 className="mb-4 text-lg font-bold">Search employees</h2>
        <form className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]" onSubmit={search}>
          <label>Department<input value={fields.department} onChange={(event) => setFields({ ...fields, department: event.target.value })} maxLength="100" placeholder="e.g. Engineering" /></label>
          <label>Position<input value={fields.position} onChange={(event) => setFields({ ...fields, position: event.target.value })} maxLength="100" placeholder="e.g. Developer" /></label>
          <div className="flex flex-wrap items-center gap-3"><button className="button" type="submit">Search</button><button type="button" className="button button-secondary" onClick={clearSearch}>Clear</button></div>
        </form>
      </section>
      <section className="card mt-4" aria-label="Employee results">
        {loading ? <p role="status">Loading employees...</p> : error ? <p className="error" role="alert">{error}</p> : employees.length === 0 ? (
          <p className="text-pitch-black-700">No employees found. Add an employee or try a different search.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="text-sm text-pitch-black-700"><tr><th className="p-3">Name</th><th className="p-3">Position</th><th className="p-3">Department</th><th className="p-3" aria-label="Actions"></th></tr></thead>
              <tbody className="divide-y divide-ebony-200">
                {employees.map((employee) => (
                  <tr key={employee._id}>
                    <td className="p-3"><strong>{employee.first_name} {employee.last_name}</strong><span className="mt-1 block text-sm text-pitch-black-700">{employee.email}</span></td>
                    <td className="p-3">{employee.position}</td><td className="p-3">{employee.department}</td>
                    <td className="p-3"><Link to={`/employees/${employee._id}`}>View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
