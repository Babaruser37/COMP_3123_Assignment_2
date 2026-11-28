import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../AuthContext';

export default function AuthPage({ mode }) {
  const signup = mode === 'signup';
  const [values, setValues] = useState({ username: '', email: '', password: '', identifier: '', loginWith: 'email' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { signIn, notice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function change(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (signup) {
        await api.post('/user/signup', {
          username: values.username,
          email: values.email,
          password: values.password,
        });
        navigate('/login', { replace: true, state: { message: 'Account created. Please sign in.' } });
      } else {
        const response = await api.post('/user/login', {
          [values.loginWith]: values.identifier,
          password: values.password,
        });
        if (typeof response.data.token !== 'string' || !response.data.token) {
          setError('The server did not return a sign-in token.');
          return;
        }
        signIn(response.data.token);
        navigate('/employees', { replace: true });
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card mx-auto mt-8 max-w-md">
      <p className="eyebrow">EMPLOYEE MANAGER</p>
      <h1 className="mb-2 text-3xl font-bold">{signup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="mb-4 text-pitch-black-700">{signup ? 'Create an account to manage your employees.' : 'Sign in to manage your employees.'}</p>
      {(location.state?.message || notice) && <p className="notice" role="status">{location.state?.message || notice}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <form className="mt-6 grid gap-4" onSubmit={submit}>
        {signup ? (
          <>
            <label>Username<input name="username" value={values.username} onChange={change} minLength="3" maxLength="100" autoComplete="username" required /></label>
            <label>Email<input name="email" type="email" value={values.email} onChange={change} maxLength="254" autoComplete="email" required /></label>
          </>
        ) : (
          <>
            <label>Sign in with
              <select name="loginWith" value={values.loginWith} onChange={change}>
                <option value="email">Email</option>
                <option value="username">Username</option>
              </select>
            </label>
            <label>{values.loginWith === 'email' ? 'Email' : 'Username'}
              <input name="identifier" type={values.loginWith === 'email' ? 'email' : 'text'} value={values.identifier} onChange={change} autoComplete="username" required />
            </label>
          </>
        )}
        <label>Password<input name="password" type="password" value={values.password} onChange={change} minLength={signup ? 6 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} required /></label>
        {signup && <p className="text-sm text-pitch-black-700">At least 6 characters and no more than 72 UTF-8 bytes.</p>}
        <button className="button" type="submit" disabled={busy}>{busy ? 'Please wait...' : signup ? 'Create account' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-sm text-pitch-black-700">
        {signup ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>Need an account? <Link to="/signup">Create one</Link></>}
      </p>
    </section>
  );
}
