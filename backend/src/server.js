import express from 'express';
import authRoutes from './routes/auth.route.js';
import messagesRoutes from './routes/messages.route.js';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const __dirname = path.resolve();
app.use('/api/auth', authRoutes);
app.use('/api/messages', messagesRoutes);
import connectDB from './lib/db.js';

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectDB();
});
