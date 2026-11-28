import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import api, { errorMessage } from '../api';

const emptyEmployee = {
  first_name: '', last_name: '', email: '', position: '', salary: '', date_of_joining: '', department: '',
};

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(emptyEmployee);
  const [picture, setPicture] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPicture(null);
    if (!id) {
      setValues(emptyEmployee);
      setLoading(false);
      setLoadError('');
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    api.get(`/emp/employees/${id}`, { signal: controller.signal })
      .then(({ data }) => {
        const employee = data.data;
        setValues({
          first_name: employee.first_name, last_name: employee.last_name, email: employee.email,
          position: employee.position, salary: String(employee.salary),
          date_of_joining: employee.date_of_joining.slice(0, 10), department: employee.department,
        });
      })
      .catch((requestError) => {
        if (!axios.isCancel(requestError)) setLoadError(errorMessage(requestError));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  function change(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    let employeeId = id;
    try {
      const response = id
        ? await api.put(`/emp/employees/${id}`, values)
        : await api.post('/emp/employees', values);
      employeeId = response.data.data._id;
      if (picture) {
        const formData = new FormData();
        formData.append('picture', picture);
        try {
          await api.post(`/emp/employees/${employeeId}/picture`, formData);
        } catch (uploadError) {
          navigate(`/employees/${employeeId}`, {
            replace: true,
            state: { message: `Employee saved, but there was a picture upload problem: ${errorMessage(uploadError)} You can edit the employee to try again.` },
          });
          return;
        }
      }
      navigate(`/employees/${employeeId}`, { replace: true, state: { message: id ? 'Employee updated.' : 'Employee created.' } });
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p role="status">Loading employee...</p>;
  if (loadError) return <section className="card"><p className="error" role="alert">{loadError}</p><Link to="/employees">Back to employees</Link></section>;

  return (
    <>
      <Link className="mb-6 inline-block" to={id ? `/employees/${id}` : '/employees'}>Back</Link>
      <div className="mb-6"><p className="eyebrow">EMPLOYEE RECORD</p><h1 className="mb-2 text-3xl font-bold">{id ? 'Edit employee' : 'Add employee'}</h1><p className="text-pitch-black-700">All fields are required except the picture.</p></div>
      <section className="card">
        {error && <p className="error" role="alert">{error}</p>}
        <form className="grid gap-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>First name<input name="first_name" value={values.first_name} onChange={change} maxLength="100" required /></label>
            <label>Last name<input name="last_name" value={values.last_name} onChange={change} maxLength="100" required /></label>
            <label>Email<input name="email" type="email" value={values.email} onChange={change} maxLength="254" required /></label>
            <label>Position<input name="position" value={values.position} onChange={change} maxLength="100" required /></label>
            <label>Department<input name="department" value={values.department} onChange={change} maxLength="100" required /></label>
            <label>Salary<input name="salary" type="number" min="0" step="any" value={values.salary} onChange={change} required /></label>
            <label>Date of joining<input name="date_of_joining" type="date" value={values.date_of_joining} onChange={change} required /></label>
            <label>Picture (optional)<input key={id || 'new'} type="file" accept="image/jpeg,image/png" onChange={(event) => setPicture(event.target.files[0] || null)} /><span className="text-sm font-normal text-pitch-black-700">JPEG or PNG, up to 2 MB. {id && 'Selecting a file replaces the current picture.'}</span></label>
          </div>
          <div className="flex flex-wrap items-center gap-3"><button className="button" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save employee'}</button><Link className="button button-secondary" to={id ? `/employees/${id}` : '/employees'}>Cancel</Link></div>
        </form>
      </section>
    </>
  );
}
