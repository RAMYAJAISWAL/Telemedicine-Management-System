import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  LogOut,
  Send,
  FileText,
  MessageSquare,
} from 'lucide-react';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://telemedicine-management-system-1.onrender.com';

export default function ConsultationRoom() {
  const { appointmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [roomStatus, setRoomStatus] = useState('Waiting for participant...');

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    let activeSocket = null;

    const initRoom = async () => {
      try {
        const { data } = await api.get(`/appointments/${appointmentId}`);
        if (!isMounted) return;
        setAppointment(data);

        const historyRes = await api.get(`/messages/${data.roomId}`);
        if (!isMounted) return;
        setMessages(historyRes.data);

        const socket = io(SOCKET_URL);
        if (!isMounted) {
          socket.disconnect();
          return;
        }

        activeSocket = socket;
        socketRef.current = socket;

        socket.emit('join-room', {
          roomId: data.roomId,
          userName: user.name,
          role: user.role,
        });

        socket.on('user-joined', ({ userName }) => {
          setRoomStatus(`${userName} joined the chat`);
        });

        socket.on('receive-message', (payload) => {
          setMessages((prev) => {
            const incomingId = String(payload.id || payload._id);
            const exists = prev.some((m) => String(m.id || m._id) === incomingId);
            return exists ? prev : [...prev, payload];
          });
        });
      } catch (err) {
        console.error(err);
      }
    };

    initRoom();

    return () => {
      isMounted = false;
      if (activeSocket) activeSocket.disconnect();
      if (socketRef.current && socketRef.current !== activeSocket) {
        socketRef.current.disconnect();
      }
      socketRef.current = null;
    };
  }, [appointmentId, user.name, user.role]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() || !socketRef.current || !appointment) return;
    socketRef.current.emit('send-message', {
      roomId: appointment.roomId,
      message: text,
      senderName: user.name,
      senderRole: user.role,
    });
    setText('');
  };

  if (!appointment) {
    return <div className="p-12 text-center text-slate-500">Entering consultation room...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full">
            Room: {appointment.roomId}
          </span>
          <h1 className="text-lg font-bold text-slate-900 mt-1">
            {user.role === 'doctor'
              ? `Consulting Patient: ${appointment.patient?.name}`
              : `Consulting ${appointment.doctor?.name} (${appointment.doctor?.specialization})`}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-100 text-slate-700">
            {roomStatus}
          </span>
          {user.role === 'doctor' && (
            <Link
              to={`/prescription/write/${appointment._id}`}
              className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700"
            >
              <FileText className="w-4 h-4" />
              Issue Prescription
            </Link>
          )}
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
          >
            <LogOut className="w-4 h-4" />
            Leave Chat
          </button>
        </div>
      </div>

      {/* Live Text Chat Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 flex flex-col h-[540px] shadow-sm">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <MessageSquare className="w-5 h-5 text-primary-600" />
            Live Text Consultation
          </div>
          <span className="text-xs text-slate-500">
            Symptoms: {appointment.symptoms}
          </span>
        </div>

        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.length === 0 ? (
            <p className="text-xs text-slate-400 text-center mt-16">
              Text-only consultation active. Messages sent here are shared live with the participant.
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id || m._id}
                className={`p-3 rounded-xl text-sm max-w-[75%] ${
                  m.senderName === user.name
                    ? 'bg-primary-600 text-white ml-auto'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                <div className="text-[11px] opacity-75 mb-0.5">
                  {m.senderName} • {m.timestamp}
                </div>
                <p>{m.message}</p>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={sendMessage} className="p-3 border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-primary-500"
          />
          <button
            type="submit"
            className="bg-primary-600 text-white px-4 py-2.5 rounded-xl hover:bg-primary-700 inline-flex items-center gap-1.5 text-sm font-semibold"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
