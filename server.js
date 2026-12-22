require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { default: mongoose } = require('mongoose');
const router = require('./src/app.js');

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL,
];
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl, Postman) and configured dev origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

app.use(express.json());
app.use(router);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    dbConnected: mongoose.connection.readyState === 1,
  });
});

const user = encodeURIComponent(process.env.MONGO_USER || '');
const pass = encodeURIComponent(process.env.MONGO_PASS || '');
const cluster = process.env.MONGO_CLUSTER || '';

const port = process.env.PORT || 8000;

async function startServer() {
  try {
    await mongoose.connect(`mongodb+srv://${user}:${pass}@${cluster}/`);
    console.log('Database connected');
  } catch (error) {
    console.error('Database connection error:', error.message);
  }

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

startServer();
