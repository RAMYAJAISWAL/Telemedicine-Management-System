
require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const Message = require('./models/Message');
const { protect } = require('./middleware/authMiddleware');

// Routes
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Connect MongoDB
connectDB();

// Initialize Express
const app = express();
const server = http.createServer(app);

// Socket.IO Configuration
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'https://telemedicine-management-system-3.onrender.com',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'https://telemedicine-management-system-3.onrender.com'
}));

app.use(express.json());

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Telemedicine API is running'
  });
});

// Get Chat Messages
app.get('/api/messages/:roomId', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      roomId: req.params.roomId
    }).sort({ createdAt: 1 });

    res.json(messages);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/admin', adminRoutes);


// ======================================
// SOCKET.IO REAL-TIME TEXT CONSULTATION
// ======================================

io.on('connection', (socket) => {

  console.log('User connected:', socket.id);

  // Join Consultation Room
  socket.on('join-room', ({ roomId, userName, role }) => {

    socket.join(roomId);

    console.log(`${userName} (${role}) joined room: ${roomId}`);

    socket.to(roomId).emit('user-joined', {
      socketId: socket.id,
      userName,
      role
    });

  });


  // Send Message (ONLY ONE LISTENER)
  socket.on('send-message', async ({
    roomId,
    message,
    senderName,
    senderRole
  }) => {

    try {

      if (!roomId || !message || !message.trim()) {
        return;
      }

      // Save message in MongoDB
      const saved = await Message.create({
        roomId,
        message: message.trim(),
        senderName,
        senderRole,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        }),
      });

      // Broadcast message to everyone in the room
      io.to(roomId).emit('receive-message', {
        id: saved._id,
        message: saved.message,
        senderName: saved.senderName,
        senderRole: saved.senderRole,
        timestamp: saved.timestamp,
      });

      console.log('Message sent successfully:', saved._id);

    } catch (error) {

      console.error('Failed to save message:', error.message);

    }

  });


  // Disconnect
  socket.on('disconnect', () => {

    console.log('User disconnected:', socket.id);

  });

});


// ======================================
// START SERVER
// ======================================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Telemedicine Server running on port ${PORT}`);
});
