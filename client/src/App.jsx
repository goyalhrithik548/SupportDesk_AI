import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { AdminRoute, ProtectedRoute } from './components/Routes.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewTicket from './pages/NewTicket.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import Articles from './pages/Articles.jsx';
import { useAuth } from './context/AuthContext.jsx';

function HomeRedirect(){const {user}=useAuth();return <Navigate to={user?'/dashboard':'/login'} replace/>;}
export default function App(){return <Routes><Route element={<Layout/>}><Route path="/" element={<HomeRedirect/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/><Route element={<ProtectedRoute/>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/tickets/new" element={<NewTicket/>}/><Route path="/tickets/:id" element={<TicketDetail/>}/><Route element={<AdminRoute/>}><Route path="/admin/articles" element={<Articles/>}/></Route></Route><Route path="*" element={<HomeRedirect/>}/></Route></Routes>;}
