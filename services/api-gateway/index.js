import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import { createServer } from 'http'; 

const ACCOUNT_SERVICE_URL = process.env.ACCOUNT_SERVICE_URL;
const TASK_SERVICE_URL = process.env.TASK_SERVICE_URL;
const CHAT_SERVICE_URL = process.env.CHAT_SERVICE_URL || "http://chat-service:3003";

const app = express();
const port = 3000; 
const httpServer = createServer(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(morgan('dev')); 
app.use(cors());

const socketIoProxy = createProxyMiddleware({
  target: CHAT_SERVICE_URL,
  changeOrigin: true,
  ws: true, 
  pathFilter: '/socket.io', 
  logger: console,
  on: {
    proxyReq: (proxyReq, req, res) => {
      console.log(`[Gateway] → WS Handshake/Req: ${req.url}`);
    },
    error: (err, req, res) => {
      console.error('[Gateway] Socket Proxy Error:', err.message);
    }
  }
});


app.use(socketIoProxy);


//API Rotaları
app.use('/auth', createProxyMiddleware({ target: `${ACCOUNT_SERVICE_URL}/auth`, changeOrigin: true }));
app.use('/users', createProxyMiddleware({ target: `${ACCOUNT_SERVICE_URL}/users`, changeOrigin: true }));
app.use('/tasks', createProxyMiddleware({ target: `${TASK_SERVICE_URL}/tasks`, changeOrigin: true }));
app.use('/assignments', createProxyMiddleware({ target: `${TASK_SERVICE_URL}/assignments`, changeOrigin: true }));
app.use('/messages', createProxyMiddleware({ target: `${CHAT_SERVICE_URL}/messages`, changeOrigin: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`API Gateway ${port} portunda çalışıyor...`);
});