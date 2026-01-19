import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation
} from 'react-router-dom';
import {
  Briefcase,
  Users,
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
  Filter,
  FileSignature,
  Sun,
  MessageSquare,
  FileArchive,
  Bell,
  Calendar as CalendarIcon
} from 'lucide-react';
import useAuthStore from './store/useAuthStore';
import Login from './pages/Login';
import Funnel from './pages/Funnel';
import Finance from './pages/Finance';
import Proposals from './pages/Proposals';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import CustomerDetails from './pages/CustomerDetails';
import Customers from './pages/Customers';
import Contracts from './pages/Contracts';
import ContractDetails from './pages/ContractDetails';
import SettingsPage from './pages/Settings';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerMessages from './pages/CustomerMessages';
import CustomerDocuments from './pages/CustomerDocuments';
import CustomerProjectDetails from './pages/CustomerPortal/CustomerProjectDetails';
import NotificationBell from './components/NotificationBell';

import Breadcrumbs from './components/Breadcrumbs';
import DailyBriefingModal from './components/DailyBriefingModal';
import { useState } from 'react';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};


// Helper for safe role check
const isCustomer = (user) => user?.role?.toLowerCase() === 'customer';

// Sidebar Component
const Sidebar = () => {
  const { logout, user } = useAuthStore();
  return (
    <div className="w-64 bg-slate-900 min-h-screen text-white flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          İpekyolu SmartWays CRM
        </h1>
      </div>

      <div className="px-6 mb-6">
        <div className="p-3 bg-slate-800 rounded-lg">
          <p className="text-sm font-medium text-white">{user?.name}</p>
          <p className="text-xs text-slate-400 capitalize">{user?.role?.toLowerCase()}</p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {isCustomer(user) ? (
          <NavLink to="/portal" icon={<LayoutDashboard size={20} />} text="Panel" />
        ) : (
          <NavLink to="/" icon={<LayoutDashboard size={20} />} text="Panel" />
        )}

        {!isCustomer(user) && (
          <NavLink to="/funnel" icon={<Filter size={20} />} text="Satış Hunisi" />
        )}

        <NavLink to="/projects" icon={<Briefcase size={20} />} text="Projeler" />
        <NavLink to="/proposals" icon={<FileText size={20} />} text="Teklifler" />

        {!isCustomer(user) && (
          <NavLink to="/customers" icon={<Users size={20} />} text="Müşteriler" />
        )}

        {!isCustomer(user) && (
          <NavLink to="/calendar" icon={<CalendarIcon size={20} />} text="Takvim" />
        )}

        <NavLink to="/finances" icon={<FileText size={20} />} text="Finans" />

        {isCustomer(user) && (
          <NavLink to="/messages" icon={<MessageSquare size={20} />} text="Mesajlar" />
        )}

        {isCustomer(user) && (
          <NavLink to="/documents" icon={<FileArchive size={20} />} text="Dokümanlar" />
        )}

        {!isCustomer(user) && (
          <NavLink to="/messages" icon={<MessageSquare size={20} />} text="Destek Talepleri" />
        )}

        {!isCustomer(user) && (
          <NavLink to="/contracts" icon={<FileSignature size={20} />} text="Sözleşmeler" />
        )}
      </nav>
      <div className="p-4 border-t border-slate-800 space-y-2">
        {!isCustomer(user) && (
          <Link
            to="/settings"
            className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors w-full p-2"
          >
            <Settings size={20} />
            <span>Ayarlar</span>
          </Link>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-3 text-red-400 hover:text-red-300 transition-colors w-full p-2"
        >
          <LogOut size={20} />
          <span>Çıkış Yap</span>
        </button>
      </div>
    </div>
  );
};


const NavLink = ({ to, icon, text }) => {
  const location = useLocation();
  const isActive =
    location.pathname === to ||
    (to === '/finances' && location.pathname.startsWith('/finances')) ||
    (to === '/projects' && location.pathname.startsWith('/projects')) ||
    (to === '/customers' && location.pathname.startsWith('/customers')) ||
    (to === '/contracts' && location.pathname.startsWith('/contracts'));

  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`}
    >
      {icon}
      <span className="font-medium">{text}</span>
    </Link>
  );
};

// Daily Briefing Button & Logic
const DailyBriefingButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuthStore();

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all animate-in fade-in zoom-in"
      >
        <Sun size={16} className="text-yellow-300" />
        Günlük Brifing
      </button>

      {isOpen && <DailyBriefingModal onClose={() => setIsOpen(false)} userName={user?.name} />}
    </>
  );
};

// Layout Component
const Layout = ({ children }) => {
  return (
    <div className="flex bg-slate-50 min-h-screen font-sans">
      <Sidebar />
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Header Bar */}
        <header className="bg-white border-b border-slate-200 h-16 px-8 flex items-center justify-between">
          <Breadcrumbs />
          <div className="flex items-center gap-4">
            <DailyBriefingButton />
            <NotificationBell />
          </div>
        </header>
        <div className="flex-1 overflow-auto p-8">{children}</div>
      </main>
    </div>
  );
};

// Home Component for Role-Based Routing
const Home = () => {
  const { user } = useAuthStore();
  if (isCustomer(user)) {
    return <CustomerDashboard />;
  }
  return <Dashboard />;
};

function App() {
  const { user } = useAuthStore();
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Home />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Customer Portal Routes */}
        <Route
          path="/portal"
          element={
            <ProtectedRoute>
              <Layout>
                <CustomerDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <Layout>
                <CustomerMessages />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/documents"
          element={
            <ProtectedRoute>
              <Layout>
                <CustomerDocuments />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/funnel"
          element={
            <ProtectedRoute>
              <Layout>
                {isCustomer(user) ? <Navigate to="/portal" replace /> : <Funnel />}
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/finances"
          element={
            <ProtectedRoute>
              <Layout>
                <Finance />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts"
          element={
            <ProtectedRoute>
              <Layout>
                {isCustomer(user) ? <Navigate to="/portal" replace /> : <Contracts />}
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts/:id"
          element={
            <ProtectedRoute>
              <Layout>
                {isCustomer(user) ? <Navigate to="/portal" replace /> : <ContractDetails />}
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/proposals"
          element={
            <ProtectedRoute>
              <Layout>
                <Proposals />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <Layout>
                <Projects />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <ProtectedRoute>
              <Layout>
                {useAuthStore.getState().user?.role === 'customer' ? (
                  <CustomerProjectDetails />
                ) : (
                  <ProjectDetails />
                )}
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <Layout>
                {isCustomer(user) ? <Navigate to="/portal" replace /> : <Customers />}
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/:id"
          element={
            <ProtectedRoute>
              <Layout>
                {isCustomer(user) ? <Navigate to="/portal" replace /> : <CustomerDetails />}
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/calendar"
          element={
            <ProtectedRoute>
              <Layout>
                {isCustomer(user) ? <Navigate to="/portal" replace /> : <Calendar />}
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                {isCustomer(user) ? <Navigate to="/portal" replace /> : <SettingsPage />}
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
