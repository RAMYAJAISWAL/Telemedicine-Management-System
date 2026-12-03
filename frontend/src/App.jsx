import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import DoctorsList from './pages/DoctorsList';
import BookAppointment from './pages/BookAppointment';
import Dashboard from './pages/Dashboard';
import ConsultationRoom from './pages/ConsultationRoom';
import WritePrescription from './pages/WritePrescription';
import ViewPrescription from './pages/ViewPrescription';
import PrescriptionsList from './pages/PrescriptionsList';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/doctors" element={<DoctorsList />} />
              <Route path="/book/:doctorId" element={<BookAppointment />} />
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/consultation/:appointmentId"
                element={
                  <PrivateRoute>
                    <ConsultationRoom />
                  </PrivateRoute>
                }
              />
              <Route
                path="/prescription/write/:appointmentId"
                element={
                  <PrivateRoute>
                    <WritePrescription />
                  </PrivateRoute>
                }
              />
              <Route
                path="/prescription/view/:appointmentId"
                element={
                  <PrivateRoute>
                    <ViewPrescription />
                  </PrivateRoute>
                }
              />
              <Route
                path="/prescriptions"
                element={
                  <PrivateRoute>
                    <PrescriptionsList />
                  </PrivateRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
