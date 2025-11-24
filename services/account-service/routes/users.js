import { Router } from 'express';
import pkg from '@prisma/client'; 
const { PrismaClient } = pkg;
import { protect, authorize } from '../middlewares/authMiddleware.js'; 
import bcrypt from 'bcryptjs';

const router = Router();
const prisma = new PrismaClient();

// Read
router.get('/', protect, authorize('ADMINUSER'), async (req, res) => {
  try{
    const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true }
    });
    res.json(users);
  }catch (error) {
    res.status(500).json({ error: 'Fetching users failed' });
  }
});


router.get('/contacts', protect, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { id: { not: req.user.id } },
      select: { id: true, name: true, email: true, role: true }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Kişi listesi alınamadı.' });
  }
});

// Create
router.post('/', protect, authorize('ADMINUSER'), async (req, res) => {
  try{
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'İsim, e-posta ve şifre alanları zorunludur.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ 
      data: { 
        name, 
        email, 
        password: hashedPassword,
        role: role || 'USER' 
      },
      select: { id: true, name: true, email: true, role: true }
    });
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: 'Kullanıcı oluşturulamadı veya e-posta zaten kullanımda.' });
  }
});

// Delete 
router.delete('/:id', protect, authorize('ADMINUSER'), async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.id === id) {
      return res.status(400).json({ error: 'Admin kendi hesabını silemez.' });
    }
    const [deletedAssignments, deletedSentMessages, deletedReceivedMessages, deletedUser] = await prisma.$transaction([
      prisma.assignment.deleteMany({ where: { userId: id } }),
      prisma.message.deleteMany({ where: { senderId: id } }),
      prisma.message.deleteMany({ where: { receiverId: id } }),
      prisma.user.delete({
        where: { id: id },
        select: { name: true, email: true }
      })
    ]);
    res.json({ message: 'Kullanıcı ve bağlı tüm kayıtları başarıyla silindi', user: deletedUser });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Silinecek kullanıcı bulunamadı.' });
    }
    res.status(500).json({ error: 'Kullanıcı silinirken bir veritabanı hatası oluştu.' });
  }
});

export default router;