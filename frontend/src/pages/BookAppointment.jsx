import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, MessageSquare, IndianRupee, CheckCircle2 } from 'lucide-react';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];
  const [doctor, setDoctor] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const { data } = await api.get(`/doctors/${doctorId}`, { params: { date } });
        setDoctor(data.doctor);
        setBookedSlots(data.bookedSlots || []);
        setTimeSlot('');
      } catch (err) {
        setError('Could not load doctor schedule');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [doctorId, date]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'patient') {
      setError('Only patient accounts can book appointments.');
      return;
    }
    if (!timeSlot) {
      setError('Please select an available time slot.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await api.post('/appointments', {
        doctorId,
        date,
        timeSlot,
        consultationType: 'Chat',
        symptoms,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-500">Loading schedule...</div>;
  if (!doctor) return <div className="p-12 text-center text-rose-600">Doctor not found</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-primary-700 text-white p-6 sm:p-8">
          <span className="text-xs uppercase font-semibold tracking-wider bg-primary-800 px-3 py-1 rounded-full">
            {doctor.specialization}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-3">{doctor.name}</h1>
          <p className="text-primary-100 text-sm mt-1">
            {doctor.qualification} • {doctor.experienceYears} Years Experience
          </p>
          <div className="mt-4 inline-flex items-center gap-1 bg-white/15 px-3.5 py-1.5 rounded-lg text-sm font-semibold">
            Consultation Fee: <IndianRupee className="w-4 h-4" />
            {doctor.consultationFee}
          </div>
        </div>

        <form onSubmit={handleBooking} className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                <Calendar className="w-4 h-4 text-primary-600" />
                Select Date
              </label>
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                <MessageSquare className="w-4 h-4 text-primary-600" />
                Consultation Mode
              </label>
              <div className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm font-medium">
                Text Chat Consultation
              </div>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
              <Clock className="w-4 h-4 text-primary-600" />
              Available Time Slots
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {doctor.availableSlots.map((slot) => {
                const isBooked = bookedSlots.includes(slot);
                const isSelected = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition ${
                      isBooked
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                        : isSelected
                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-primary-500'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Describe Your Symptoms / Reason for Visit
            </label>
            <textarea
              required
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g., Persistent headache for 3 days, mild fever..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition"
          >
            <CheckCircle2 className="w-5 h-5" />
            {submitting ? 'Confirming Booking...' : `Confirm & Pay ₹${doctor.consultationFee}`}
          </button>
        </form>
      </div>
    </div>
  );
}
