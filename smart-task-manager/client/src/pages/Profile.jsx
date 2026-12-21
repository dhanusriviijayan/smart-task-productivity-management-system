import { ArrowRight, BadgeCheck, CalendarDays, CircleUserRound, LockKeyhole, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const initials = user?.name?.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || 'U';
  return (
    <div className="page-stack profile-page">
      <section className="welcome-row"><div><p className="eyebrow">YOUR ACCOUNT</p><h1>Your profile<span className="heading-period">.</span></h1><p className="page-subtitle">A quick look at the account behind your workspace.</p></div></section>
      <section className="profile-overview panel"><div className="profile-avatar">{initials}</div><div className="profile-title"><p className="eyebrow">DAYMARK MEMBER</p><h2>{user?.name}</h2><p>{user?.email}</p></div><span className="account-verified"><BadgeCheck size={16} />Account active</span></section>
      <section className="profile-grid"><article className="panel profile-details"><div className="panel-heading"><div><p className="eyebrow">ACCOUNT DETAILS</p><h2>Your information</h2></div></div><div className="profile-detail-row"><span className="profile-detail-icon"><CircleUserRound size={18} /></span><div><small>Full name</small><strong>{user?.name}</strong></div></div><div className="profile-detail-row"><span className="profile-detail-icon"><Mail size={18} /></span><div><small>Email address</small><strong>{user?.email}</strong></div></div><div className="profile-detail-row"><span className="profile-detail-icon"><CalendarDays size={18} /></span><div><small>Workspace</small><strong>Personal workspace</strong></div></div></article><article className="panel profile-security"><div className="panel-heading"><div><p className="eyebrow">PRIVACY & SECURITY</p><h2>Your data stays yours</h2></div><span className="security-icon"><LockKeyhole size={18} /></span></div><p>Tasks and notifications are private to your account. Your password is stored as a secure hash, and your session is protected with a signed token.</p><Link className="panel-link" to="/tasks">Review your tasks<ArrowRight size={15} /></Link></article></section>
    </div>
  );
}