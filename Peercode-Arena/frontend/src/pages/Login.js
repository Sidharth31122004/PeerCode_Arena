import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const validate = () => {
    const errors = {};
    if (!email) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email';
    if (!password) errors.password = 'Password is required';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: '100%', background: '#0d0d0d',
    border: `1px solid ${fieldErrors[field] ? '#ef4743' : '#2a2a2a'}`,
    borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14,
    outline: 'none', transition: 'border-color 0.15s',
  });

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
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, margin: '0 auto 12px',
            background: 'linear-gradient(135deg, #00d4aa, #1976d2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 800, color: '#000',
          }}>C</div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>Welcome back</h1>
          <p style={{ color: '#505050', fontSize: 13, marginTop: 4 }}>Sign in to your CodeArena account</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#808080', marginBottom: 6 }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setFieldErrors(f => ({ ...f, email: '' })); }}
              placeholder="you@example.com"
              autoComplete="email"
              style={inputStyle('email')}
              onFocus={e => { if (!fieldErrors.email) e.target.style.borderColor = '#00d4aa'; }}
              onBlur={e => { if (!fieldErrors.email) e.target.style.borderColor = '#2a2a2a'; }}
            />
            {fieldErrors.email && <div style={{ fontSize: 11, color: '#ef4743', marginTop: 4 }}>{fieldErrors.email}</div>}
          </div>

          {/* Password */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#808080', marginBottom: 6 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setFieldErrors(f => ({ ...f, password: '' })); }}
                placeholder="Your password"
                autoComplete="current-password"
                style={{ ...inputStyle('password'), paddingRight: 44 }}
                onFocus={e => { if (!fieldErrors.password) e.target.style.borderColor = '#00d4aa'; }}
                onBlur={e => { if (!fieldErrors.password) e.target.style.borderColor = '#2a2a2a'; }}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#505050', fontSize: 13, padding: 0,
              }}>
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {fieldErrors.password && <div style={{ fontSize: 11, color: '#ef4743', marginTop: 4 }}>{fieldErrors.password}</div>}
          </div>

          {/* Error banner */}
          {error && (
            <div style={{
              background: 'rgba(239,71,67,0.1)', border: '1px solid rgba(239,71,67,0.25)',
              borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#ef4743', marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span>⚠️</span> {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-teal"
            style={{ width: '100%', justifyContent: 'center', padding: '11px', fontSize: 14 }}>
            {loading
              ? <><span className="loading-spinner" style={{ width: 14, height: 14 }} /> Signing in...</>
              : 'Sign In'
            }
          </button>
        </form>

        {/* JWT info badge */}
        <div style={{
          marginTop: 16, padding: '8px 12px',
          background: 'rgba(0,212,170,0.05)', border: '1px solid rgba(0,212,170,0.1)',
          borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{ fontSize: 14 }}>🔐</span>
          <span style={{ fontSize: 11, color: '#505050' }}>
            Secured with JWT — 7 day session, auto-refreshed
          </span>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#505050' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#00d4aa', fontWeight: 600 }}>Sign up free</Link>
        </div>
      </div>
    </div>
  );
}
