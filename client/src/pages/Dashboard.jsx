import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, PageHeader, TicketCard } from '../components/Layout.jsx';

export default function Dashboard() {
  const { user } = useAuth(); const admin = user.role === 'admin';
  const [tickets, setTickets] = useState([]); const [filters, setFilters] = useState({ status: '', category: '', priority: '' }); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  useEffect(() => { let active = true; setLoading(true); const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    api.get('/tickets', { params }).then(({ data }) => { if (active) setTickets(data.data.tickets); }).catch((err) => { if (active) setError(err.response?.data?.message || 'Could not load tickets.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filters]);
  return <><PageHeader eyebrow={admin ? 'SUPPORT WORKSPACE' : `HELLO, ${user.name.split(' ')[0].toUpperCase()}`} title={admin ? 'Ticket inbox' : 'Your support requests'} description={admin ? 'Every conversation, in one place.' : 'Keep an eye on your requests and the answers from your support team.'} action={!admin && <Link className="button button-primary" to="/tickets/new"><span>＋</span> New ticket</Link>}/>
    {admin && <div className="filter-bar">{[['status','All statuses',['open','needs-review','in-progress','resolved']],['category','All categories',['technical','billing','account','other']],['priority','All priorities',['low','medium','high']]].map(([key,label,options])=><select key={key} aria-label={label} value={filters[key]} onChange={(e)=>setFilters({...filters,[key]:e.target.value})}><option value="">{label}</option>{options.map((value)=><option key={value} value={value}>{value.replace('-',' ')}</option>)}</select>)}<span className="filter-count">{tickets.length} {tickets.length === 1 ? 'ticket' : 'tickets'}</span></div>}
    {error && <p className="notice notice-error">{error}</p>}{loading ? <p className="muted">Loading tickets…</p> : tickets.length ? <div className="ticket-list">{tickets.map((ticket)=><TicketCard key={ticket._id} ticket={ticket}/>)}</div> : <EmptyState title={admin ? 'Your inbox is clear.' : 'Nothing here yet.'}>{admin ? 'New requests will show up here.' : <>When you need a hand, start a request and we’ll take it from there. <Link to="/tickets/new">Create your first ticket</Link></>}</EmptyState>}
  </>;
}
