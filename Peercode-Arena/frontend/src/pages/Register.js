import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (username.length < 3) { setError('Username must be at least 3 characters'); return; }
    setLoading(true);
    try {
      await register(username, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', background: '#0d0d0d', border: '1px solid #2a2a2a',
    borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14,
    outline: 'none', transition: 'border-color 0.15s',
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0a0a0a', padding: 24,
    }}>
      <div style={{
        width: '100%', maxWidth: 400,
        background: '#111', border: '1px solid #1e1e1e',
        borderRadius: 16, padding: '36px 32px',
        animation: 'fadeIn 0.3s ease',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, margin: '0 auto 12px',
            background: 'linear-gradient(135deg, #00d4aa, #1976d2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 800, color: '#000',
          }}>C</div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>Create account</h1>
          <p style={{ color: '#505050', fontSize: 13, marginTop: 4 }}>Join CodeArena and start solving</p>
        </div>

        <form onSubmit={handleSubmit}>
          {[
            { label: 'Username', type: 'text', value: username, onChange: setUsername, placeholder: 'coolcoder42' },
            { label: 'Email', type: 'email', value: email, onChange: setEmail, placeholder: 'you@example.com' },
            { label: 'Password', type: 'password', value: password, onChange: setPassword, placeholder: 'Min. 6 characters' },
          ].map(field => (
            <div key={field.label} style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#808080', marginBottom: 6 }}>
                {field.label}
              </label>
              <input
                type={field.type}
                value={field.value}
                onChange={e => field.onChange(e.target.value)}
                placeholder={field.placeholder}
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#00d4aa'}
                onBlur={e => e.target.style.borderColor = '#2a2a2a'}
              />
            </div>
          ))}

          {error && (
            <div style={{
              background: 'rgba(239,71,67,0.1)', border: '1px solid rgba(239,71,67,0.25)',
              borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#ef4743', marginBottom: 16,
            }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-teal" style={{ width: '100%', justifyContent: 'center', padding: '11px', fontSize: 14, marginTop: 6 }}>
            {loading ? <><span className="loading-spinner" style={{ width: 14, height: 14 }} /> Creating account...</> : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#505050' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#00d4aa', fontWeight: 600 }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
