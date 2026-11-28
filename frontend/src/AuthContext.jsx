import { createContext, useContext, useEffect, useState } from 'react';
import { TOKEN_KEY } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [notice, setNotice] = useState('');

  useEffect(() => {
    function expireSession() {
      setToken(null);
      setNotice('Your session has expired. Please sign in again.');
    }
    window.addEventListener('session-expired', expireSession);
    return () => window.removeEventListener('session-expired', expireSession);
  }, []);

  function signIn(nextToken) {
    sessionStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setNotice('');
  }

  function signOut() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setNotice('');
  }

  return (
    <AuthContext.Provider value={{ token, notice, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
