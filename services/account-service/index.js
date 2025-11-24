import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';

dotenv.config();
const app = express();
const port = process.env.PORT || 3001; 

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.get('/', (req, res) => {
  res.send('Account service is running');
});


app.listen(port, '0.0.0.0', () => {
  console.log(`Account Service ${port} portunda çalışıyor...`);
});