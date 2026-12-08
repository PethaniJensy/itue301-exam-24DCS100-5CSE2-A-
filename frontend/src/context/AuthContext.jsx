import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // read saved login (so refreshing the page does not log the user out)
  const saved = JSON.parse(localStorage.getItem('auth') || 'null');
  const [auth, setAuth] = useState(saved || { customer: null, token: null, role: null });

  function login(customer, token) {
    const data = { customer, token, role: customer.role };
    setAuth(data);
    localStorage.setItem('auth', JSON.stringify(data));
  }

  function logout() {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem('auth');
  }

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

// small helper so components can write: const { token } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
