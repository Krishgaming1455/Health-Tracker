import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import AuthScreen from './components/AuthScreen';
import HomeScreen from './components/HomeScreen';
import ProfileScreen from './components/ProfileScreen';
import GymScreen from './components/GymScreen';
import DietScreen from './components/DietScreen';
import RecoveryScreen from './components/RecoveryScreen';
import MythsScreen from './components/MythsScreen';

const NAV_TABS = [
  { id: 'home', label: '🏠 Home' },
  { id: 'profile', label: '⚖️ Profile' },
  { id: 'gym', label: '💪 Gym' },
  { id: 'diet', label: '🥗 Diet' },
  { id: 'recovery', label: '🩹 Recovery' },
  { id: 'myths', label: '🧠 Myths' },
] as const;

const MOBILE_TABS = [
  { id: 'home', icon: '🏠', label: 'Home' },
  { id: 'gym', icon: '💪', label: 'Gym' },
  { id: 'diet', icon: '🥗', label: 'Diet' },
  { id: 'recovery', icon: '🩹', label: 'Recovery' },
  { id: 'profile', icon: '⚖️', label: 'Profile' },
] as const;

function AppInner() {
  const { currentUser, isGuest, loading, screen, setScreen, profile, logout } = useApp();

  const isLoggedIn = currentUser !== null;
  const displayName = isGuest ? 'Guest' : (profile.name || currentUser?.email || '');

  if (loading) {
    return (
      <div className="loading-overlay">
        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 32, letterSpacing: 3, color: 'var(--accent)', marginBottom: 20 }}>
          FIT<span style={{ color: 'var(--accent2)' }}>FORGE</span>
        </div>
        <div className="loading-dots">
          <div className="loading-dot"></div>
          <div className="loading-dot"></div>
          <div className="loading-dot"></div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <AuthScreen />;
  }

  return (
    <>
      <header className="site-header">
        <a className="logo" onClick={() => setScreen('home')} style={{ cursor: 'pointer' }}>
          FIT<span>FORGE</span>
        </a>
        <nav className="nav-tabs">
          {NAV_TABS.map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${screen === tab.id ? 'active' : ''}`}
              onClick={() => setScreen(tab.id as typeof screen)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="auth-header-right">
          <span className="auth-user-display">
            {isGuest ? '👤' : '✅'} {displayName}
          </span>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="mobile-nav">
        <div className="mobile-user-bar">
          <span>{isGuest ? '👤' : '✅'} {displayName}</span>
          <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--red)', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
            Logout
          </button>
        </div>
        <div className="mobile-nav-inner">
          {MOBILE_TABS.map(tab => (
            <button
              key={tab.id}
              className={`mobile-nav-btn ${screen === tab.id ? 'active' : ''}`}
              onClick={() => setScreen(tab.id as typeof screen)}
            >
              <span className="icon">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ paddingTop: 58 }}>
        {screen === 'home' && <HomeScreen />}
        {screen === 'profile' && <ProfileScreen />}
        {screen === 'gym' && <GymScreen />}
        {screen === 'diet' && <DietScreen />}
        {screen === 'recovery' && <RecoveryScreen />}
        {screen === 'myths' && <MythsScreen />}
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
