import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../api';

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // one handler for all inputs (uses the input's name attribute)
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    const url = isRegister ? '/auth/register' : '/auth/login';

    try {
      const res = await fetch(API + url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.errors ? data.errors.join(', ') : data.message);
        return;
      }

      if (isRegister) {
        setIsRegister(false);
        setMessage('Registered successfully. Please login.');
        return;
      }

      login(data.customer, data.token);
      navigate(data.customer.role === 'agent' ? '/agent' : '/book');
    } catch (err) {
      setMessage('Cannot connect to server');
    }
  }

  return (
    <div className="page">
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      <form onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <input name="name" placeholder="Name" value={form.name} onChange={handleChange} />
            <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />
          </>
        )}
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} />
        <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
      </form>
      <p className={message.startsWith('Registered') ? 'success' : 'error'}>{message}</p>
      <button onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'Already have an account? Login' : 'New user? Register'}
      </button>
    </div>
  );
}

export default LoginPage;
