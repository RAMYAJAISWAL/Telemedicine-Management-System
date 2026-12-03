import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, Award, IndianRupee, Calendar } from 'lucide-react';

const SPECIALIZATIONS = [
  'All',
  'General Medicine',
  'Cardiology',
  'Dermatology',
  'Pediatrics',
  'Orthopedics',
  'Neurology',
  'Psychiatry',
];

export default function DoctorsList() {
  const [doctors, setDoctors] = useState([]);
  const [specialization, setSpecialization] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/doctors', {
          params: { specialization, search },
        });
        setDoctors(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [specialization, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Find a Specialist</h1>
          <p className="text-slate-600 mt-1">Select a verified doctor to book an online consultation</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search by doctor name or specialty..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
        {SPECIALIZATIONS.map((spec) => (
          <button
            key={spec}
            onClick={() => setSpecialization(spec)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
              specialization === spec
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {spec}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading verified doctors...</div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-600 font-medium">No verified doctors matched your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => (
            <div
              key={doc._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 mb-2">
                      {doc.specialization}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">{doc.name}</h3>
                    <p className="text-sm text-slate-500">{doc.qualification}</p>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-600 line-clamp-2">{doc.bio}</p>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-primary-600" />
                    {doc.experienceYears} yrs exp.
                  </span>
                  <span className="flex items-center font-bold text-slate-900">
                    <IndianRupee className="w-4 h-4" />
                    {doc.consultationFee}
                  </span>
                </div>
              </div>

              <Link
                to={`/book/${doc._id}`}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-primary-600 text-white py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition"
              >
                <Calendar className="w-4 h-4" />
                Book Appointment
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
