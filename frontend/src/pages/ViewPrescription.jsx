import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { Printer, Stethoscope } from 'lucide-react';

export default function ViewPrescription() {
  const { appointmentId } = useParams();
  const [rx, setRx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRx = async () => {
      try {
        const { data } = await api.get(`/prescriptions/appointment/${appointmentId}`);
        setRx(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRx();
  }, [appointmentId]);

  if (loading) return <div className="p-12 text-center text-slate-500">Loading prescription...</div>;
  if (!rx) return <div className="p-12 text-center text-rose-600">Prescription not found.</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="no-print flex justify-end mb-4">
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-primary-700"
        >
          <Printer className="w-4 h-4" />
          Print / Save as PDF
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between border-b border-slate-200 pb-6 gap-4">
          <div className="flex items-center gap-2.5 text-primary-700 font-bold text-xl">
            <Stethoscope className="w-6 h-6" />
            <span>MediConnect E-Prescription</span>
          </div>
          <div className="sm:text-right text-sm">
            <p className="font-bold text-slate-900 text-base">{rx.doctor?.name}</p>
            <p className="text-slate-600">{rx.doctor?.qualification}</p>
            <p className="text-primary-700 font-medium">{rx.doctor?.specialization}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl text-sm">
          <div>
            <span className="text-slate-500 block text-xs">Patient Name</span>
            <span className="font-semibold text-slate-900">{rx.patient?.name}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-xs">Age / Gender</span>
            <span className="font-semibold text-slate-900">
              {rx.patient?.age || '-'} yrs / {rx.patient?.gender || '-'}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-xs">Blood Group</span>
            <span className="font-semibold text-slate-900">{rx.patient?.bloodGroup || '-'}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-xs">Consultation Date</span>
            <span className="font-semibold text-slate-900">{rx.appointment?.date}</span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Diagnosis</h3>
          <p className="text-lg font-bold text-slate-900 mt-1">{rx.diagnosis}</p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Prescribed Medications (Rx)
          </h3>
          <table className="w-full text-left text-sm border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="py-2.5 px-4">Medicine</th>
                <th className="py-2.5 px-4">Dosage</th>
                <th className="py-2.5 px-4">Frequency</th>
                <th className="py-2.5 px-4">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rx.medications.map((m, i) => (
                <tr key={i}>
                  <td className="py-3 px-4 font-semibold text-slate-900">{m.name}</td>
                  <td className="py-3 px-4">{m.dosage}</td>
                  <td className="py-3 px-4">{m.frequency}</td>
                  <td className="py-3 px-4">{m.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {rx.labTests && rx.labTests.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recommended Lab Tests</h3>
            <div className="flex flex-wrap gap-2 mt-2">
              {rx.labTests.map((test, idx) => (
                <span key={idx} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold">
                  {test}
                </span>
              ))}
            </div>
          </div>
        )}

        {rx.advice && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Doctor&apos;s Advice</h3>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">{rx.advice}</p>
          </div>
        )}

        {rx.followUpDate && (
          <div className="pt-4 border-t border-slate-200 text-sm text-slate-700">
            <span className="font-semibold">Next Follow-Up:</span> {rx.followUpDate}
          </div>
        )}
      </div>
    </div>
  );
}
