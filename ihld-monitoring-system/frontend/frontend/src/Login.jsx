import { useState } from 'react';
import { supabase } from './supabase';
import './App.css'; // Menggunakan style yang sudah ada

const IconAlertSmall = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5" />
    <path d="M12 16h.01" />
  </svg>
);

const IconSpinner = () => (
  <svg className="icon-refresh" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);

const ERROR_MESSAGES = {
  'Invalid login credentials': 'Email atau password salah. Coba periksa lagi.',
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Proses login ke Supabase
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      setError(ERROR_MESSAGES[loginError.message] || loginError.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo-mark">T</div>
          <h2 className="login-title">Login Dashboard</h2>
          <p className="login-subtitle">Masuk untuk memantau IHLD</p>
        </div>

        {error && (
          <div className="login-alert" role="alert">
            <IconAlertSmall />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form" noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
              disabled={loading}
              className="form-input"
              placeholder="admin@telkom.co.id"
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={loading}
              className="form-input"
              placeholder="********"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" aria-busy={loading}>
            {loading && <IconSpinner />}
            {loading ? 'Memeriksa\u2026' : 'Masuk'}
          </button>
        </form>

        <p className="login-footer-note">Telkom IHLD Monitoring 2026 Akses internal</p>
      </div>
    </div>
  );
}