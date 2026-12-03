import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Plus, Trash2, CheckCircle } from 'lucide-react';

export default function WritePrescription() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [medications, setMedications] = useState([
    { name: '', dosage: '1 Tablet', frequency: 'Twice daily', duration: '5 days', instructions: 'After food' },
  ]);
  const [labTests, setLabTests] = useState('');
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const apptRes = await api.get(`/appointments/${appointmentId}`);
        setAppointment(apptRes.data);

        try {
          const rxRes = await api.get(`/prescriptions/appointment/${appointmentId}`);
          if (rxRes.data) {
            setDiagnosis(rxRes.data.diagnosis);
            setMedications(rxRes.data.medications);
            setLabTests((rxRes.data.labTests || []).join(', '));
            setAdvice(rxRes.data.advice || '');
            setFollowUpDate(rxRes.data.followUpDate || '');
          }
        } catch (_) {
          // No existing prescription yet
        }
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [appointmentId]);

  const handleMedChange = (index, field, value) => {
    const updated = [...medications];
    updated[index][field] = value;
    setMedications(updated);
  };

  const addMedicine = () => {
    setMedications([
      ...medications,
      { name: '', dosage: '1 Tablet', frequency: 'Once daily', duration: '5 days', instructions: '' },
    ]);
  };

  const removeMedicine = (index) => {
    if (medications.length === 1) return;
    setMedications(medications.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/prescriptions', {
        appointmentId,
        diagnosis,
        medications,
        labTests: labTests
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        advice,
        followUpDate,
      });
      navigate(`/prescription/view/${appointmentId}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving prescription');
    } finally {
      setSaving(false);
    }
  };

  if (!appointment) return <div className="p-12 text-center text-slate-500">Loading patient info...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Digital E-Prescription</h1>
        <p className="text-sm text-slate-600 mt-1">
          Patient: <span className="font-semibold">{appointment.patient?.name}</span> •{' '}
          {appointment.patient?.age || '-'} yrs • {appointment.patient?.gender || '-'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Clinical Diagnosis</label>
            <input
              required
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g., Acute Viral Upper Respiratory Infection"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-slate-700">Medications</label>
              <button
                type="button"
                onClick={addMedicine}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg hover:bg-primary-100"
              >
                <Plus className="w-3.5 h-3.5" /> Add Medicine
              </button>
            </div>

            <div className="space-y-3">
              {medications.map((med, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <input
                    required
                    placeholder="Medicine Name (e.g. Paracetamol 650mg)"
                    value={med.name}
                    onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                    className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                  <input
                    required
                    placeholder="Dosage"
                    value={med.dosage}
                    onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                  <input
                    required
                    placeholder="Frequency"
                    value={med.frequency}
                    onChange={(e) => handleMedChange(idx, 'frequency', e.target.value)}
                    className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                  <input
                    required
                    placeholder="Duration"
                    value={med.duration}
                    onChange={(e) => handleMedChange(idx, 'duration', e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeMedicine(idx)}
                    className="sm:col-span-1 text-rose-500 hover:text-rose-700 flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Recommended Lab Tests (Comma-separated)
              </label>
              <input
                value={labTests}
                onChange={(e) => setLabTests(e.target.value)}
                placeholder="CBC, Blood Sugar Fasting, Lipid Profile"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Follow-Up Date</label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Dietary & General Advice</label>
            <textarea
              rows={3}
              value={advice}
              onChange={(e) => setAdvice(e.target.value)}
              placeholder="Stay hydrated, take adequate rest..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition"
          >
            <CheckCircle className="w-5 h-5" />
            {saving ? 'Issuing Prescription...' : 'Save & Issue E-Prescription'}
          </button>
        </form>
      </div>
    </div>
  );
}
