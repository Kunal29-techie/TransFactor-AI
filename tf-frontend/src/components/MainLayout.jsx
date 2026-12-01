import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { 
  FlaskConical, LayoutDashboard, FileEdit, History, Plus, 
  BookOpen, HelpCircle, Bell, Settings, LogOut, User, Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function MainLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Compute initials
  const initials = user?.full_name 
    ? user.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : (user?.email ? user.email.substring(0, 2).toUpperCase() : 'TF');

  return (
    <div className="app-container">
      {/* LEFT SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Transcription Core</h2>
          <p>v2.4.1-stable</p>
        </div>
        
        <div className="nav-links">
          <NavLink to="/workspace" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <FlaskConical size={18} /> Workspace
          </NavLink>
          <NavLink to="/analysis" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} /> TF Classification
          </NavLink>
          <NavLink to="/editor" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <FileEdit size={18} /> Sequence Editor
          </NavLink>
          <NavLink to="/history" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <History size={18} /> Project History
          </NavLink>
          <NavLink to="/contact" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <Mail size={18} /> Contact Us
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <NavLink to="/analysis" style={{ textDecoration: 'none' }}>
            <button className="btn-new-analysis">
              <Plus size={18} /> NEW ANALYSIS
            </button>
          </NavLink>
          <div className="footer-link">
            <BookOpen size={18} /> Documentation
          </div>
          <div className="footer-link">
            <HelpCircle size={18} /> Support
          </div>
        </div>
      </aside>

      {/* MAIN WRAPPER */}
      <div className="main-wrapper">
        
        {/* TOP NAV */}
        <header className="topbar">
          <div className="topbar-left">
            <div className="topbar-logo">TransFactor AI</div>
            <div className="topbar-nav">
              <NavLink to="/" className={({isActive}) => `top-link ${isActive ? 'active' : ''}`}>Dashboard</NavLink>
              <NavLink to="/analysis" className={({isActive}) => `top-link ${location.pathname.includes('/analysis') ? 'active' : ''}`}>Analysis</NavLink>
              <NavLink to="/history" className={({isActive}) => `top-link ${isActive ? 'active' : ''}`}>History</NavLink>
              <NavLink to="/contact" className={({isActive}) => `top-link ${isActive ? 'active' : ''}`}>Contact Us</NavLink>
            </div>
          </div>
          <div className="topbar-right" style={{ position: 'relative' }}>
            <div 
              title={`Email notifications active for ${user?.email || 'user'}`}
              style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#10b981' }}
            >
              <Bell size={20} />
            </div>

            {/* User Profile Pill & Dropdown Trigger */}
            <div 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 8px 4px 4px',
                borderRadius: '24px',
                backgroundColor: 'rgba(15, 76, 129, 0.08)',
                border: '1px solid rgba(15, 76, 129, 0.15)',
                cursor: 'pointer'
              }}
            >
              <div className="avatar" style={{ margin: 0 }}>
                {initials}
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.full_name || user?.email?.split('@')[0]}
              </span>
            </div>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div 
                style={{
                  position: 'absolute',
                  top: '48px',
                  right: '0',
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                  border: '1px solid #e2e8f0',
                  width: '260px',
                  zIndex: 1000,
                  overflow: 'hidden'
                }}
              >
                <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                  <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.9rem' }}>
                    {user?.full_name || 'Researcher'}
                  </div>
                  <div style={{ fontSize: '0.775rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <Mail size={12} /> {user?.email}
                  </div>
                  {user?.institution && (
                    <div style={{ fontSize: '0.725rem', color: '#94a3b8', marginTop: '2px' }}>
                      {user.institution}
                    </div>
                  )}
                </div>

                <div style={{ padding: '8px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    fontSize: '0.8rem',
                    color: '#059669',
                    backgroundColor: '#ecfdf5',
                    borderRadius: '6px',
                    marginBottom: '4px'
                  }}>
                    <Bell size={14} />
                    <span>Email alerts on job completion</span>
                  </div>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: '#dc2626',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* DYNAMIC PAGE CONTENT */}
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
