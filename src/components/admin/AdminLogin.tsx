import { useState } from 'react';
import { supabase } from '../../utils/supabase';

interface AdminLoginProps {
  onClose: () => void;
  onLogin: (session?: any) => void;
}

export function AdminLogin({ onClose, onLogin }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // 1. Check default admin credentials (works even if Supabase is offline/paused)
    const isDefaultAdmin =
      (cleanEmail === 'admin@fathurtia.com' || cleanEmail === 'admin@example.com' || cleanEmail === 'fathur@love.com') &&
      cleanPassword === 'admin123';

    if (isDefaultAdmin) {
      const mockSession = {
        user: { id: 'admin-local', email: cleanEmail },
        access_token: 'local-admin-token',
      };
      localStorage.setItem('local_admin_session', JSON.stringify(mockSession));
      setLoading(false);
      onLogin(mockSession);
      onClose();
      return;
    }

    // 2. Try Supabase Auth
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (!signInError && data?.session) {
        setLoading(false);
        onLogin(data.session);
        onClose();
        return;
      }

      if (signInError) {
        setError(signInError.message || 'Email atau password salah.');
      }
    } catch (err: any) {
      console.warn('Supabase auth network error:', err);
      setError('Koneksi ke Supabase gagal (proyek mungkin dijeda). Silakan gunakan kredensial bawaan: admin@fathurtia.com / admin123');
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Backdrop */
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9998,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
        fontFamily: "'Poppins', sans-serif",
      }}
      onClick={onClose}
    >
      {/* Modal card */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: '420px',
          background: '#FFFDF0',
          borderRadius: '24px',
          border: '4px solid #000',
          boxShadow: '10px 10px 0px #000',
          padding: '40px 36px 36px',
          position: 'relative',
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '16px', right: '16px',
            width: '36px', height: '36px',
            background: '#FFE600', color: '#000',
            border: '2px solid #000', borderRadius: '10px',
            boxShadow: '3px 3px 0px #000',
            fontWeight: 900, fontSize: '16px',
            cursor: 'pointer', lineHeight: 1,
          }}
        >
          ✕
        </button>

        {/* Badge */}
        <span style={{
          display: 'inline-block',
          background: '#FF5C8A', color: '#fff',
          fontWeight: 800, fontSize: '10px',
          textTransform: 'uppercase', letterSpacing: '0.1em',
          padding: '5px 14px', borderRadius: '10px',
          border: '2px solid #000', boxShadow: '3px 3px 0px #000',
          marginBottom: '16px',
        }}>
          ADMIN ONLY
        </span>

        <h2 style={{
          fontWeight: 900, fontSize: '1.8rem',
          color: '#000', letterSpacing: '-0.02em',
          marginBottom: '8px',
        }}>
          Login Admin
        </h2>
        <p style={{ fontSize: '13px', color: '#555', fontWeight: 500, marginBottom: '28px' }}>
          Masuk untuk mengelola dan mengunggah foto baru ke galeri.
        </p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Email */}
          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="email@contoh.com"
              required
              style={{
                width: '100%', padding: '12px 14px',
                border: '3px solid #000', borderRadius: '12px',
                boxShadow: '4px 4px 0px #000',
                fontSize: '14px', fontFamily: "'Poppins', sans-serif",
                fontWeight: 500, outline: 'none',
                background: '#fff',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Password */}
          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%', padding: '12px 14px',
                border: '3px solid #000', borderRadius: '12px',
                boxShadow: '4px 4px 0px #000',
                fontSize: '14px', fontFamily: "'Poppins', sans-serif",
                fontWeight: 500, outline: 'none',
                background: '#fff',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: '#FFE4E4', color: '#c00',
              border: '2px solid #c00', borderRadius: '10px',
              padding: '10px 14px', fontSize: '13px', fontWeight: 600,
            }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '4px',
              padding: '14px', background: '#FF5C8A', color: '#fff',
              border: '3px solid #000', borderRadius: '14px',
              boxShadow: '5px 5px 0px #000',
              fontWeight: 900, fontSize: '15px',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              fontFamily: "'Poppins', sans-serif",
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>

        {/* Credentials info box */}
        <div style={{
          marginTop: '20px',
          padding: '12px 14px',
          background: '#FFF8D6',
          border: '2px dashed #000',
          borderRadius: '12px',
          fontSize: '12px',
          color: '#333',
        }}>
          <div style={{ fontWeight: 800, color: '#000', marginBottom: '4px' }}>
            💡 Kredensial Login Admin:
          </div>
          <div><strong>Email:</strong> <code>admin@fathurtia.com</code></div>
          <div><strong>Password:</strong> <code>admin123</code></div>
        </div>
      </div>
    </div>
  );
}
