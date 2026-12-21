import { ArrowDownRight, ArrowRight, BarChart3, CalendarCheck2, CheckCircle2, Clock3, Layers3, MoveUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const highlights = [
  { icon: Layers3, number: '01', title: 'Make room to think', text: 'Keep the moving pieces in one calm, clear place.' },
  { icon: CalendarCheck2, number: '02', title: 'See what is next', text: 'Know what is due, what can wait, and where to begin.' },
  { icon: BarChart3, number: '03', title: 'Notice your progress', text: 'Build momentum with a view of the work you finish.' },
];

export default function LandingPage() {
  const { user } = useAuth();
  return (
    <div className="landing-page">
      <header className="public-nav"><Link className="brand-lockup public-brand" to="/"><span className="brand-symbol"><Clock3 size={19} /></span><span>daymark<span className="brand-period">.</span></span></Link><nav><a href="#approach">The approach</a><a href="#features">What you get</a></nav><div className="public-nav-actions"><Link className="text-link" to={user ? '/dashboard' : '/login'}>{user ? 'Open workspace' : 'Log in'}</Link><Link className="button button-primary" to={user ? '/dashboard' : '/register'}>{user ? 'Go to dashboard' : 'Get started'}<ArrowRight size={16} /></Link></div></header>
      <main>
        <section className="landing-hero" id="approach">
          <div className="hero-image" role="img" aria-label="A quiet, sunlit workspace ready for focused work" />
          <div className="hero-copy"><span className="hero-kicker"><span className="kicker-dot" />A CLEARER WAY TO WORK</span><h1>Make today<br />count for <em>you.</em></h1><p>Daymark gives your work a place to land, your deadlines a little breathing room, and your progress a shape you can see.</p><div className="hero-actions"><Link to={user ? '/dashboard' : '/register'} className="button button-light">Start your workspace<ArrowRight size={17} /></Link><a className="hero-scroll" href="#features"><ArrowDownRight size={17} />Explore the details</a></div></div>
          <div className="hero-index"><span>01</span><span className="hero-index-line" /><span>03</span></div>
          <div className="hero-note"><span className="note-check"><CheckCircle2 size={16} /></span><span>One thing at a time.<br /><strong>That is plenty.</strong></span></div>
        </section>
        <section className="landing-intro"><p className="eyebrow">A BETTER KIND OF PRODUCTIVITY</p><div className="intro-grid"><h2>Less mental clutter.<br /><span>More meaningful work.</span></h2><p>Your to-do list should help you move forward, not make the day feel heavier. Bring tasks, dates, and progress together in a workspace that feels easy to return to.</p></div></section>
        <section className="feature-strip" id="features">{highlights.map(({ icon: Icon, number, title, text }) => <article className="feature-item" key={number}><div className="feature-top"><span>{number} / 03</span><Icon size={20} /></div><h3>{title}</h3><p>{text}</p></article>)}</section>
        <section className="landing-cta"><div><p className="eyebrow">YOUR NEXT GOOD DAY STARTS HERE</p><h2>Give your focus<br />a home.</h2></div><Link className="button button-primary" to={user ? '/dashboard' : '/register'}>Create a free account<MoveUpRight size={17} /></Link></section>
      </main>
      <footer className="public-footer"><Link className="brand-lockup public-brand" to="/"><span className="brand-symbol"><Clock3 size={17} /></span><span>daymark<span className="brand-period">.</span></span></Link><span>Thoughtful task management for real life.</span><span>© {new Date().getFullYear()} Daymark</span></footer>
    </div>
  );
}