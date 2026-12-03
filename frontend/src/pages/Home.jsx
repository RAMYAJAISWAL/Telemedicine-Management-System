import { Link } from 'react-router-dom';
import { MessageSquare, ShieldCheck, FileCheck, Clock, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="bg-gradient-to-b from-primary-50/70 to-slate-50">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <span className="inline-block px-3.5 py-1.5 rounded-full bg-primary-100 text-primary-800 text-xs font-semibold tracking-wide uppercase mb-5">
          24/7 Digital Healthcare Platform
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
          Consult Verified Specialists From Anywhere, Anytime
        </h1>
        <p className="mt-5 text-lg text-slate-600 max-w-2xl mx-auto">
          Book instant text consultations, chat securely with doctors in real time, and receive digital e-prescriptions straight to your dashboard.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3.5 rounded-xl font-semibold hover:bg-primary-700 shadow-sm transition"
          >
            Book a Consultation
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-slate-800 border border-slate-300 px-6 py-3.5 rounded-xl font-semibold hover:bg-slate-50 transition"
          >
            Join as Doctor / Patient
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
          {[
            {
              icon: MessageSquare,
              title: 'Real-Time Text Consultations',
              desc: 'Built-in Socket.io live text chat room for every scheduled appointment.',
            },
            {
              icon: ShieldCheck,
              title: 'Verified Specialists',
              desc: 'Every doctor profile is reviewed and verified by platform administrators.',
            },
            {
              icon: FileCheck,
              title: 'Digital E-Prescriptions',
              desc: 'Structured prescriptions with dosage, lab tests, and printable PDF layout.',
            },
            {
              icon: Clock,
              title: 'Instant Slot Booking',
              desc: 'Real-time slot availability preventing double bookings across doctors.',
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mb-4">
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
