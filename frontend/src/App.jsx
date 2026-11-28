import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import AuthPage from './pages/AuthPage';
import EmployeeList from './pages/EmployeeList';
import EmployeeForm from './pages/EmployeeForm';
import EmployeeDetail from './pages/EmployeeDetail';

function ProtectedRoutes() {
  const { token } = useAuth();
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function App() {
  const { token, signOut } = useAuth();
  return (
    <>
      <header className="border-b border-pitch-black-700 bg-pitch-black-900">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center">
          <Link className="text-lg font-bold text-tea-green-50" to="/">Employee Manager</Link>
          <nav className="flex flex-wrap items-center gap-4 font-semibold [&_a]:text-tea-green-200" aria-label="Main navigation">
            {token ? (
              <>
                <Link to="/employees">Employees</Link>
                <button className="text-tea-green-200 hover:underline" onClick={signOut}>Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/signup">Create account</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Routes>
          <Route path="/" element={<Navigate to={token ? '/employees' : '/login'} replace />} />
          <Route path="/login" element={token ? <Navigate to="/employees" replace /> : <AuthPage key="login" mode="login" />} />
          <Route path="/signup" element={token ? <Navigate to="/employees" replace /> : <AuthPage key="signup" mode="signup" />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/employees" element={<EmployeeList />} />
            <Route path="/employees/new" element={<EmployeeForm />} />
            <Route path="/employees/:id" element={<EmployeeDetail />} />
            <Route path="/employees/:id/edit" element={<EmployeeForm />} />
          </Route>
          <Route path="*" element={<div className="card"><h1 className="mb-3 text-3xl font-bold">Page not found</h1><Link to="/">Go home</Link></div>} />
        </Routes>
      </main>
    </>
  );
}
