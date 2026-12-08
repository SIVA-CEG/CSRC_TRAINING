import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Trainings from './pages/Trainings';
import TrainingDetail from './pages/TrainingDetail';
import MockGateway from './pages/MockGateway';
import PaymentResult from './pages/PaymentResult';
import MyRegistrations from './pages/MyRegistrations';
import Profile from './pages/Profile';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen">Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index element={<Navigate to="trainings" replace />} />
        <Route path="trainings" element={<Trainings />} />
        <Route path="trainings/:id" element={<TrainingDetail />} />
        <Route path="pay/mock/:id" element={<MockGateway />} />
        <Route path="payment/result/:id" element={<PaymentResult />} />
        <Route path="my-registrations" element={<MyRegistrations />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}