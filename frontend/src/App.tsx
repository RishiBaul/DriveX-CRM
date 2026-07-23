import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import CustomerDetail from './pages/CustomerDetail'
import CustomerEdit from './pages/CustomerEdit'
import Deals from './pages/Deals'
import Tasks from './pages/Tasks'
import StockYard from './pages/StockYard'
import CallLogs from './pages/CallLogs'
import Messages from './pages/Messages'
import MessageTemplates from './pages/MessageTemplates'
import Teams from './pages/Teams'
import Users from './pages/Users'
import Analytics from './pages/Analytics'
import { ReactNode } from 'react'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <ErrorBoundary>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/new" element={<CustomerEdit />} />
        <Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="customers/:id/edit" element={<CustomerEdit />} />
        <Route path="deals" element={<Deals />} />
        <Route path="stock-yard" element={<StockYard />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="calls" element={<CallLogs />} />
        <Route path="messages" element={<Messages />} />
        <Route path="message-templates" element={<MessageTemplates />} />
        <Route path="teams" element={<Teams />} />
        <Route path="users" element={<Users />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>
    </Routes>
    </ErrorBoundary>
  )
}
