import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import api, { errorMessage } from '../api';
import Picture from '../components/Picture';

export default function EmployeeDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api.get(`/emp/employees/${id}`, { signal: controller.signal })
      .then((response) => setEmployee(response.data.data))
      .catch((requestError) => {
        if (!axios.isCancel(requestError)) setError(errorMessage(requestError));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  async function remove() {
    if (!window.confirm('Delete this employee? This cannot be undone.')) return;
    setBusy(true);
    setError('');
    try {
      await api.delete(`/emp/employees/${id}`);
      navigate('/employees', { replace: true, state: { message: 'Employee deleted.' } });
    } catch (requestError) {
      const message = errorMessage(requestError);
      if (requestError.response?.status === 500 && message.startsWith('Employee was deleted,')) {
        navigate('/employees', { replace: true, state: { message } });
      } else {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p role="status">Loading employee...</p>;
  if (!employee) return <section className="card"><p className="error" role="alert">{error || 'Employee not found.'}</p><Link to="/employees">Back to employees</Link></section>;

  return (
    <>
      <Link className="mb-6 inline-block" to="/employees">Back to employees</Link>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div><p className="eyebrow">EMPLOYEE DETAILS</p><h1 className="mb-2 text-3xl font-bold">{employee.first_name} {employee.last_name}</h1><p className="text-pitch-black-700">{employee.position} | {employee.department}</p></div>
        <div className="flex flex-wrap items-center gap-3"><Link className="button button-secondary" to={`/employees/${id}/edit`}>Edit</Link><button className="button button-danger" onClick={remove} disabled={busy}>{busy ? 'Deleting...' : 'Delete'}</button></div>
      </div>
      {location.state?.message && <p className="notice" role="status">{location.state.message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <section className="card flex flex-col items-start gap-8 sm:flex-row">
        <Picture employee={employee} />
        <dl className="grid w-full flex-1 grid-cols-2 gap-6 [&_dd]:break-words [&_dt]:mb-1 [&_dt]:text-sm [&_dt]:text-pitch-black-700">
          <div><dt>Email</dt><dd>{employee.email}</dd></div>
          <div><dt>Position</dt><dd>{employee.position}</dd></div>
          <div><dt>Department</dt><dd>{employee.department}</dd></div>
          <div><dt>Salary</dt><dd>{employee.salary}</dd></div>
          <div><dt>Date of joining</dt><dd>{employee.date_of_joining?.slice(0, 10)}</dd></div>
        </dl>
      </section>
    </>
  );
}
