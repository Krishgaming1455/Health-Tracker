import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function AuthScreen() {
  const { login, signup, loginAsGuest } = useApp();
  const [mode, setMode] = useState<'login'|'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!email || !password) return setError('❌ Email and password required');
    setLoading(true);
    const err = await login(email, password);
    setLoading(false);
    if (err) setError('❌ ' + err);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!email || !password || !confirm) return setError('❌ All fields required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('❌ Invalid email');
    if (password.length < 6) return setError('❌ Password min 6 characters');
    if (password !== confirm) return setError('❌ Passwords do not match');
    setLoading(true);
    const res = await signup(email, password);
    setLoading(false);
    if (res.error) return setError('❌ ' + res.error);
    if (res.confirm) setSuccess('✅ Check your email to confirm your account!');
  };

  const toggle = () => { setMode(m => m === 'login' ? 'signup' : 'login'); setError(''); setSuccess(''); };

  return (
    <div className="auth-screen">
      <div className="auth-box">
        <div className="auth-logo">FIT<span>FORGE</span></div>
        <div className="auth-tagline">Train smart. Eat right. Track everything.</div>
        <div className="auth-card">
          {mode === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{position:'relative'}}>
                  <input className="form-input" type={showPwd ? 'text' : 'password'} placeholder="••••••" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" style={{paddingRight:40}} />
                  <button type="button" onClick={() => setShowPwd(v => !v)} style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:14,color:'var(--muted)'}}>
                    {showPwd ? '🙈' : '👁'}
                  </button>
                </div>
              </div>
              {error && <div style={{background:'rgba(255,68,102,.08)',border:'1px solid rgba(255,68,102,.25)',borderRadius:8,padding:'9px 13px',color:'var(--red)',fontSize:12,marginBottom:12}}>{error}</div>}
              <button className="btn-primary btn-full" type="submit" disabled={loading}>
                {loading ? 'Logging in…' : '🔐 Login'}
              </button>
              <div className="auth-toggle-text">
                <span>Don't have an account? </span>
                <button className="auth-toggle-btn" type="button" onClick={toggle}>Sign up</button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignup}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type={showPwd ? 'text' : 'password'} placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <div style={{position:'relative'}}>
                  <input className="form-input" type={showPwd ? 'text' : 'password'} placeholder="Repeat password" value={confirm} onChange={e => setConfirm(e.target.value)} style={{paddingRight:40}} />
                  <button type="button" onClick={() => setShowPwd(v => !v)} style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:14,color:'var(--muted)'}}>
                    {showPwd ? '🙈' : '👁'}
                  </button>
                </div>
              </div>
              {error && <div style={{background:'rgba(255,68,102,.08)',border:'1px solid rgba(255,68,102,.25)',borderRadius:8,padding:'9px 13px',color:'var(--red)',fontSize:12,marginBottom:12}}>{error}</div>}
              {success && <div style={{background:'rgba(68,255,136,.08)',border:'1px solid rgba(68,255,136,.25)',borderRadius:8,padding:'9px 13px',color:'var(--green)',fontSize:12,marginBottom:12}}>{success}</div>}
              <button className="btn-primary btn-full" type="submit" disabled={loading}>
                {loading ? 'Creating account…' : '✨ Create Account'}
              </button>
              <div className="auth-toggle-text">
                <span>Already have an account? </span>
                <button className="auth-toggle-btn" type="button" onClick={toggle}>Login</button>
              </div>
            </form>
          )}
          <div className="guest-mode-note">
            <div className="guest-mode-note-text">Just want to explore?</div>
            <button className="btn-secondary btn-full" onClick={loginAsGuest}>👤 Continue as Guest</button>
            <div className="guest-warning">⚠️ Guest mode: data won't be saved between sessions</div>
          </div>
        </div>
      </div>
    </div>
  );
}
