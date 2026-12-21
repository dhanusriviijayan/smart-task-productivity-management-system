import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Activity, Bell, CalendarDays, CheckSquare, ChevronRight, CircleUserRound, LayoutDashboard, LogOut, Menu, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navigation = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { label: 'My tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Calendar', path: '/calendar', icon: CalendarDays },
  { label: 'Notifications', path: '/notifications', icon: Bell },
  { label: 'Reports', path: '/reports', icon: Activity },
];

const titleMap = { '/dashboard': 'Overview', '/tasks': 'My tasks', '/calendar': 'Calendar', '/notifications': 'Notifications', '/reports': 'Reports', '/profile': 'Your profile' };

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const title = titleMap[location.pathname] || 'Overview';
  const initials = user?.name?.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || 'U';

  function signOut() {
    logout();
    navigate('/');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={closeMenu} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup"><span className="brand-symbol"><Activity size={19} strokeWidth={2.2} /></span><span>daymark<span className="brand-period">.</span></span><button className="icon-button mobile-close" onClick={closeMenu} aria-label="Close menu"><X size={18} /></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={18} /><span>{label}</span>{label === 'Notifications' && <span className="nav-dot" />}</NavLink>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="focus-note"><span className="focus-note-icon"><Activity size={15} /></span><p>A little progress,<br /><strong>every day.</strong></p><ChevronRight size={15} /></div>
          <NavLink to="/profile" onClick={closeMenu} className={({ isActive }) => `account-link ${isActive ? 'account-active' : ''}`}><span className="avatar">{initials}</span><span className="account-name"><strong>{user?.name}</strong><small>Personal workspace</small></span><ChevronRight size={15} /></NavLink>
          <button className="logout-link" onClick={signOut}><LogOut size={17} /><span>Log out</span></button>
        </div>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{title}</strong></div>
          <div className="topbar-actions"><span className="today-label">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span><NavLink to="/notifications" className="icon-button topbar-bell" aria-label="Notifications"><Bell size={18} /></NavLink><NavLink to="/tasks?new=1" className="button button-primary topbar-add"><Plus size={16} />New task</NavLink></div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}