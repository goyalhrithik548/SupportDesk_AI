import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Layout() {
  const { user, logout } = useAuth();
  return <><header className="topbar"><Link className="brand" to={user ? '/dashboard' : '/login'}><span className="brand-icon">S</span> SupportDesk <span className="brand-ai">AI</span></Link>
    {user && <nav><NavLink to="/dashboard">{user.role === 'admin' ? 'All tickets' : 'My tickets'}</NavLink>{user.role === 'admin' && <NavLink to="/admin/articles">Knowledge base</NavLink>}</nav>}
    {user && <div className="profile"><span className="avatar">{user.name.charAt(0).toUpperCase()}</span><span className="profile-name">{user.name}</span><button className="button button-quiet button-small" onClick={logout}>Sign out</button></div>}
  </header><main className="main"><Outlet /></main><footer className="footer">SupportDesk AI <span>•</span> Your team, one conversation away</footer></>;
}

export function PageHeader({ eyebrow, title, description, action }) {
  return <div className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p className="muted page-description">{description}</p>}</div>{action && <div>{action}</div>}</div>;
}

export function TicketCard({ ticket }) {
  return <Link className="ticket-card" to={`/tickets/${ticket._id}`}>
    <div className="ticket-main"><span className="ticket-id">#{ticket._id.slice(-6).toUpperCase()}</span><h3>{ticket.subject}</h3><p className="muted clamp">{ticket.description}</p><p className="ticket-byline">{ticket.userId?.name ? `Submitted by ${ticket.userId.name} · ` : ''}{new Date(ticket.createdAt).toLocaleDateString()}</p></div>
    <div className="ticket-tags"><span className={`pill status-${ticket.status}`}>{ticket.status.replace('-', ' ')}</span><span className={`pill priority-${ticket.priority}`}>{ticket.priority} priority</span><span className="pill category-pill">{ticket.category}</span></div><span className="chevron">›</span>
  </Link>;
}

export function EmptyState({ title, children }) { return <div className="empty-state"><span className="empty-mark">✳</span><h3>{title}</h3><p className="muted">{children}</p></div>; }
