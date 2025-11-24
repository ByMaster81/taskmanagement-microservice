import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import tasksRoutes from './routes/tasks.js';
import assignmentsRoutes from './routes/assignments.js';

dotenv.config();
const app = express();
const port = process.env.PORT || 3002; 

app.use(cors());
app.use(express.json());

app.use('/tasks', tasksRoutes);
app.use('/assignments', assignmentsRoutes);

app.listen(port, '0.0.0.0', () => {
  console.log(`Task Service ${port} portunda çalışıyor...`);
});