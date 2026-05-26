import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Problems' },
    { to: '/arena', label: '⚔️ Arena', special: true },
  ];

  return (
    <nav style={{
      background: '#111111',
      borderBottom: '1px solid #1e1e1e',
      padding: '0 24px',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 6,
          background: 'linear-gradient(135deg, #00d4aa, #1976d2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 800, fontSize: 14, color: '#000'
        }}>C</div>
        <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.3px', color: '#fff' }}>
          Code<span style={{ color: '#00d4aa' }}>Arena</span>
        </span>
      </Link>

      {/* Center nav */}
      <div style={{ display: 'flex', gap: 4 }}>
        {navLinks.map(({ to, label, special }) => {
          const isActive = location.pathname === to || (to === '/arena' && location.pathname.startsWith('/battle'));
          return (
            <Link key={to} to={to} style={{
              padding: '6px 14px', borderRadius: 6, fontSize: 13, fontWeight: 500,
              color: isActive ? '#fff' : special ? '#ffa116' : '#a0a0a0',
              background: isActive
                ? special ? 'rgba(255,161,22,0.12)' : 'rgba(255,255,255,0.07)'
                : 'transparent',
              border: isActive && special ? '1px solid rgba(255,161,22,0.3)' : '1px solid transparent',
              transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              {label}
              {special && connected && user && (
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#00d4aa', display: 'inline-block' }} />
              )}
            </Link>
          );
        })}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {user ? (
          <>
            <Link to="/profile" style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 12px', borderRadius: 6,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid #2a2a2a',
              fontSize: 13, fontWeight: 500,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#00d4aa'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#2a2a2a'}
            >
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                background: 'linear-gradient(135deg, #00d4aa, #1976d2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, color: '#000'
              }}>
                {user.username[0].toUpperCase()}
              </div>
              <span style={{ color: '#e0e0e0' }}>{user.username}</span>
            </Link>
            <button onClick={handleLogout} className="btn-ghost" style={{ padding: '5px 12px' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{
              padding: '6px 14px', borderRadius: 6, fontSize: 13,
              background: 'transparent', color: '#a0a0a0',
              border: '1px solid #2a2a2a', display: 'inline-block',
              transition: 'all 0.15s',
            }}>
              Sign In
            </Link>
            <Link to="/register" className="btn-teal" style={{ padding: '6px 14px' }}>
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
