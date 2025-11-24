// middlewares/authMiddleware.js
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 'protect' middleware'i: Kullanıcının giriş yapıp yapmadığını kontrol eder
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      });

      if (!req.user) {
         return res.status(401).json({ error: 'Yetkisiz: Bu tokene ait kullanıcı bulunamadı.' });
      }
      
      next(); 
    } catch (error) {
      console.error('Token doğrulama hatası:', error.message);
      return res.status(401).json({ error: 'Yetkisiz: Geçersiz token' });
    }
  }

  if (!token) {
    return res.status(401).json({ error: 'Yetkisiz: Token bulunamadı' });
  }
};

// 'authorize' middleware'i: Kullanıcının rolünü (örn: ADMINUSER) kontrol eder
export const authorize = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) { 
      return res.status(403).json({ error: 'Erişim reddedildi: Bu işlem için yetkiniz yok' });
    }
    next();
  };
};