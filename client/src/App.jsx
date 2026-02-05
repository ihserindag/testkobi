import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation
} from 'react-router-dom';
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
import Layout from './components/Layout';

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
              <Layout>{isCustomer(user) ? <Navigate to="/portal" replace /> : <Funnel />}</Layout>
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
              <Layout>{isCustomer(user) ? <Navigate to="/portal" replace /> : <Calendar />}</Layout>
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
