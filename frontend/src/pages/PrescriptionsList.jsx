import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FileText, Calendar } from 'lucide-react';

export default function PrescriptionsList() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/prescriptions');
        setList(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="p-12 text-center text-slate-500">Loading prescriptions...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">Digital Prescriptions</h1>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No digital prescriptions available yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {list.map((rx) => (
            <div key={rx._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {rx.appointment?.date}
                </span>
                <span>{rx.medications?.length || 0} Medicines</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{rx.diagnosis}</h3>
              <p className="text-sm text-slate-600 mt-1">
                {user.role === 'doctor'
                  ? `Patient: ${rx.patient?.name}`
                  : `Issued by ${rx.doctor?.name} (${rx.doctor?.specialization})`}
              </p>

              <Link
                to={`/prescription/view/${rx.appointment?._id}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
              >
                <FileText className="w-4 h-4" />
                Open Printable E-Prescription
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
