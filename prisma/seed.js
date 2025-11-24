// prisma/seed.js
import pkg from '@prisma/client';
import bcrypt from 'bcryptjs';

const { PrismaClient } = pkg; 
const prisma = new PrismaClient();

async function main() {
  console.log(`Start seeding ...`);

  // Admin Ali
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin Ali',
      password: adminPassword,
      role: 'ADMINUSER',
    },
  });


  const userPassword1 = await bcrypt.hash('user123', 10);
  const user1 = await prisma.user.upsert({
    where: { email: 'isimsuyakisik@example.com' },
    update: {},
    create: {
      email: 'isimsuyakisik@example.com',
      name: 'İşinsu Yakışıklı',
      password: userPassword1,
      role: 'USER',
    },
  });


  const userPassword2 = await bcrypt.hash('user123', 10);
  const user2 = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'Kullanıcı Veli',
      password: userPassword2,
      role: 'USER',
    },
  });

  console.log({ adminUser, user1, user2 });
  console.log(`Seeding finished.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });