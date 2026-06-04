const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();

// CORS configuration - Allow all origins in dev, or specific frontend port
app.use(cors({
  origin: '*', // We can restrict this in production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parser - URL-encoded is critical for Twilio webhooks
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Welcome / Health check route
app.get('/', (req, res) => {
  res.json({ message: 'BizBot API is running...' });
});

// Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/leads', require('./routes/leads'));
app.use('/api/faq', require('./routes/faq'));
app.use('/api/whatsapp', require('./routes/whatsapp'));

// Seeding Route (dev only)
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/seed', require('./routes/seed'));
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

// Boot sequence: connect to DB first, THEN start listening
const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`);
    server.close(() => process.exit(1));
  });
};

startServer();

