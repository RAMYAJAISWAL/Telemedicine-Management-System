import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  MessageSquare,
  FileText,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  IndianRupee,
  ShieldAlert,
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      if (user.role === 'admin') {
        const { data } = await api.get('/admin/dashboard');
        setAdminData(data);
      }
      const res = await api.get('/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.role]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      loadData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleVerifyDoctor = async (doctorId) => {
    try {
      await api.patch(`/admin/doctors/${doctorId}/verify`);
      loadData();
    } catch (err) {
      alert('Verification toggle failed');
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-500">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user.name}
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            {user.role === 'doctor'
              ? `${user.specialization} • Manage consultations and issue digital prescriptions`
              : user.role === 'admin'
              ? 'Platform Overview, Doctor Verifications & Revenue Analytics'
              : 'Manage your upcoming text consultations and health records'}
          </p>
        </div>

        {user.role === 'patient' && (
          <Link
            to="/doctors"
            className="inline-flex items-center justify-center bg-primary-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition"
          >
            + Book New Consultation
          </Link>
        )}
      </div>

      {user.role === 'doctor' && !user.isVerified && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-800">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">
            Your doctor profile is currently pending Admin verification. Once approved, patients will be able to book appointments with you.
          </p>
        </div>
      )}

      {/* ADMIN VIEW */}
      {user.role === 'admin' && adminData && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-sm">
                <span>Total Patients</span>
                <Users className="w-4 h-4 text-primary-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">{adminData.stats.totalPatients}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-sm">
                <span>Registered Doctors</span>
                <CheckCircle className="w-4 h-4 text-primary-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">{adminData.stats.totalDoctors}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-sm">
                <span>Total Appointments</span>
                <Calendar className="w-4 h-4 text-primary-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">{adminData.stats.totalAppointments}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-sm">
                <span>Consultation Revenue</span>
                <IndianRupee className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">₹{adminData.stats.totalRevenue}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-bold text-lg text-slate-900">Doctor Verification Management</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-6">Doctor</th>
                    <th className="py-3 px-6">Specialization</th>
                    <th className="py-3 px-6">Qualification</th>
                    <th className="py-3 px-6">Fee</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adminData.allDoctors.map((doc) => (
                    <tr key={doc._id}>
                      <td className="py-3.5 px-6 font-medium text-slate-900">{doc.name}</td>
                      <td className="py-3.5 px-6">{doc.specialization}</td>
                      <td className="py-3.5 px-6">{doc.qualification}</td>
                      <td className="py-3.5 px-6">₹{doc.consultationFee}</td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            doc.isVerified
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {doc.isVerified ? 'Verified' : 'Pending Approval'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <button
                          onClick={() => handleVerifyDoctor(doc._id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            doc.isVerified
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-primary-600 text-white hover:bg-primary-700'
                          }`}
                        >
                          {doc.isVerified ? 'Revoke' : 'Approve Doctor'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* APPOINTMENTS LIST FOR PATIENT, DOCTOR & ADMIN */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-lg text-slate-900">
            {user.role === 'doctor' ? 'Patient Consultation Queue' : 'Appointments'}
          </h2>
          <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
            {appointments.length} Total
          </span>
        </div>

        {appointments.length === 0 ? (
          <div className="p-10 text-center text-slate-500">No appointments scheduled yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((appt) => (
              <div
                key={appt._id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        appt.status === 'Confirmed'
                          ? 'bg-sky-50 text-sky-700'
                          : appt.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {appt.status}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      Text Chat
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {appt.date}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {appt.timeSlot}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg">
                    {user.role === 'patient'
                      ? `${appt.doctor?.name} (${appt.doctor?.specialization})`
                      : `Patient: ${appt.patient?.name} (${appt.patient?.age || '-'} yrs, ${
                          appt.patient?.gender || '-'
                        })`}
                  </h3>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-700">Symptoms:</span> {appt.symptoms}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {appt.status === 'Confirmed' && (
                    <Link
                      to={`/consultation/${appt._id}`}
                      className="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Join Consultation Room
                    </Link>
                  )}

                  {user.role === 'doctor' && appt.status !== 'Cancelled' && (
                    <Link
                      to={`/prescription/write/${appt._id}`}
                      className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                    >
                      <FileText className="w-4 h-4" />
                      {appt.status === 'Completed' ? 'Edit Prescription' : 'Write Prescription'}
                    </Link>
                  )}

                  {appt.status === 'Completed' && (
                    <Link
                      to={`/prescription/view/${appt._id}`}
                      className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-100 transition"
                    >
                      <FileText className="w-4 h-4" />
                      View Prescription
                    </Link>
                  )}

                  {appt.status === 'Confirmed' && (
                    <button
                      onClick={() => handleStatusChange(appt._id, 'Cancelled')}
                      className="inline-flex items-center gap-1 text-sm text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl font-medium"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
