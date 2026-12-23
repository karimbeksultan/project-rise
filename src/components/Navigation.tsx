import React, { useState } from 'react';
import {
  LayoutDashboard, User, TrendingUp, Zap, Dumbbell, Calendar, Trophy,
  ArrowLeftRight, Briefcase, Newspaper, Swords, BarChart3, Settings, Save,
  Menu, X, Shield, Home,
} from 'lucide-react';
import { CareerState, ScreenId } from '../types/game';

interface Props {
  career: CareerState;
  activeScreen: ScreenId;
  onNavigate: (s: ScreenId) => void;
  onMainMenu: () => void;
}

const NAV_SECTIONS: Array<{
  title: string;
  items: Array<{ id: ScreenId; label: string; icon: React.ReactNode }>;
}> = [
  {
    title: 'Career',
    items: [
      { id: 'hub', label: 'Career Hub', icon: <LayoutDashboard size={16} /> },
      { id: 'match_prep', label: 'Next Match', icon: <Shield size={16} /> },
      { id: 'training', label: 'Training & Rehab', icon: <Dumbbell size={16} /> },
      { id: 'fixtures', label: 'Fixtures (30)', icon: <Calendar size={16} /> },
      { id: 'league_table', label: 'League Table', icon: <Trophy size={16} /> },
    ],
  },
  {
    title: 'Player',
    items: [
      { id: 'profile', label: 'Profile', icon: <User size={16} /> },
      { id: 'attributes', label: 'Attributes', icon: <TrendingUp size={16} /> },
      { id: 'ego', label: 'Ego & Abilities', icon: <Zap size={16} /> },
      { id: 'stats', label: 'Career Stats', icon: <BarChart3 size={16} /> },
    ],
  },
  {
    title: 'World',
    items: [
      { id: 'transfers', label: 'Transfers', icon: <ArrowLeftRight size={16} /> },
      { id: 'agent', label: 'Agent', icon: <Briefcase size={16} /> },
      { id: 'rivals', label: 'Rivals', icon: <Swords size={16} /> },
      { id: 'awards', label: 'Awards & Legacy', icon: <Trophy size={16} /> },
      { id: 'news', label: 'News & Media', icon: <Newspaper size={16} /> },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'saves', label: 'Save & Load', icon: <Save size={16} /> },
      { id: 'settings', label: 'Settings', icon: <Settings size={16} /> },
    ],
  },
];

export const Navigation: React.FC<Props> = ({ career, activeScreen, onNavigate, onMainMenu }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const offersCount = career.offers.length;
  const spCount = career.player.skillPoints;

  const renderLinks = (closeOnClick = false) => (
    <>
      <div className="sidebar-brand">
        <div className="brand-mark">R</div>
        <div>
          <div className="brand-title">Project Rise</div>
          <div className="brand-sub">The Egoist</div>
        </div>
      </div>

      {NAV_SECTIONS.map((sec) => (
        <div key={sec.title}>
          <div className="nav-section-label">{sec.title}</div>
          {sec.items.map((item) => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              className={`nav-item ${activeScreen === item.id ? 'active' : ''}`}
              onClick={() => {
                onNavigate(item.id);
                if (closeOnClick) setDrawerOpen(false);
              }}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.id === 'transfers' && offersCount > 0 && (
                <span className="nav-badge">{offersCount}</span>
              )}
              {item.id === 'attributes' && spCount > 0 && (
                <span className="nav-badge gold">{spCount}</span>
              )}
            </button>
          ))}
        </div>
      ))}

      <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
        <button className="nav-item" onClick={onMainMenu}>
          <Home size={16} />
          <span>Main Menu</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className="sidebar">{renderLinks(false)}</aside>

      <header className="mobile-topbar">
        <button
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
          style={{ padding: 6, color: 'var(--text-primary)' }}
        >
          <Menu size={22} />
        </button>
        <div className="font-display" style={{ fontSize: 18, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Project Rise <span style={{ color: 'var(--accent-ego)' }}>Egoist</span>
        </div>
        <div className="chip chip-pitch num" style={{ fontSize: 13 }}>
          {career.player.overall} OVR
        </div>
      </header>

      {drawerOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setDrawerOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
              <button aria-label="Close menu" onClick={() => setDrawerOpen(false)} style={{ padding: 6 }}>
                <X size={20} />
              </button>
            </div>
            {renderLinks(true)}
          </div>
        </div>
      )}

      <nav className="mobile-bottom-nav">
        {[
          { id: 'hub' as ScreenId, label: 'Hub', icon: <LayoutDashboard size={18} /> },
          { id: 'match_prep' as ScreenId, label: 'Play', icon: <Shield size={18} /> },
          { id: 'ego' as ScreenId, label: 'Ego', icon: <Zap size={18} /> },
          { id: 'transfers' as ScreenId, label: 'Market', icon: <ArrowLeftRight size={18} /> },
          { id: 'attributes' as ScreenId, label: 'Stats', icon: <TrendingUp size={18} /> },
        ].map((item) => (
          <button
            key={item.id}
            className={`mobile-nav-btn ${activeScreen === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
