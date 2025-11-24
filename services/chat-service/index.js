import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import messageRoutes from './routes/messages.js'; 
import path from 'path'; 
import { fileURLToPath } from 'url';

dotenv.config();
const prisma = new PrismaClient();

const app = express();
const port = process.env.PORT || 3003;
const httpServer = createServer(app); 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({ origin: "*" }));
app.use(express.json());
app.use('/messages', messageRoutes); 

// SOCKET.IO
const io = new Server(httpServer, {
  serveClient: false, // Genelde API arkasında false kullanılır
  cors: {
    origin: "*", // Gateway üzerinden geldiği için origin farklı görünebilir
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["polling", "websocket"]
});

// JWT Middleware for handshake
io.engine.use((req, res, next) => {
  // Handshake olup olmadığını kontrol et
  const isHandshake = req._query && req._query.sid === undefined;
  
  if (!isHandshake) {
    return next();
  }

  // Token'ı URL'den güvenli bir şekilde al
  // req.url string olarak gelir: "/socket.io/?token=xyz&EIO=4..."
  let token = req._query?.token;
  
  if (!token) {
    // Fallback: Standart URL parsing deneyelim
    try {
        const urlObj = new URL(req.url, `http://${req.headers.host}`);
        token = urlObj.searchParams.get('token');
    } catch (e) {
        // URL parse hatası yoksay
    }
  }

  if (!token) {
    console.log("Socket handshake reddedildi: Token bulunamadı");
    // Socket.io protokol hatası mesajı
    const err = { message: "Authentication error", code: 401 };
    return next(err); 
  }

  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedToken; 
    next();
  } catch (err) {
    console.log("Socket handshake reddedildi: Token geçersiz");
    const error = { message: "Invalid token", code: 401 };
    return next(error);
  }
});

io.on('connection', (socket) => {
  // io.engine.use'da req nesnesine eklediğimiz user'ı alıyoruz
  const user = socket.request.user; 
  
  // Güvenlik: User yoksa bağlantıyı kes (Middleware kaçırırsa diye)
  if(!user) {
    socket.disconnect();
    return;
  }

  socket.user = user;
  console.log(`Chat Service: Kullanıcı bağlandı: ${user.name} (ID: ${user.id})`);
  socket.join(user.id); // Kullanıcıyı kendi ID'siyle odaya al

  socket.on('sendMessage', async (data) => {
    try {
      const { receiverId, content } = data;
      const senderId = user.id;
      
      if (!receiverId || !content) return;

      const newMessage = await prisma.message.create({
        data: { content, senderId, receiverId },
        include: { sender: { select: { id: true, name: true } } }
      });

    
      io.to(receiverId).emit('receiveMessage', newMessage);
      socket.emit('receiveMessage', newMessage); 
      
    } catch (error) {
      console.error("Chat Service (Socket) Hatası:", error);
      socket.emit('error', { message: 'Mesaj iletilemedi.' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`Chat Service: Kullanıcı ayrıldı: ${user.name}`);
  });
});

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Chat Service ${port} portunda çalışıyor...`);
});