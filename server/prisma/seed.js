const bcrypt = require('bcryptjs');
const { PrismaClient, Role } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const superAdminPass = await bcrypt.hash('superadmin123', 10);
  const adminPass = await bcrypt.hash('admin123', 10);
  const soldierPass = await bcrypt.hash('123', 10);

  // SUPER_ADMIN - Full platform control
  await prisma.user.upsert({
    where: { nrp: 'super-admin' },
    update: {},
    create: {
      nrp: 'super-admin',
      name: 'Super Administrator',
      rank: 'Kolonel',
      role: Role.SUPER_ADMIN,
      passwordHash: superAdminPass,
    },
  });

  // Regular ADMIN - Monitoring only
  await prisma.user.upsert({
    where: { nrp: 'admin01' },
    update: {},
    create: {
      nrp: 'admin01',
      name: 'Komandan Admin',
      rank: 'Mayor',
      role: Role.ADMIN,
      passwordHash: adminPass,
    },
  });

  // PRAJURIT
  await prisma.user.upsert({
    where: { nrp: '01' },
    update: {},
    create: {
      nrp: '01',
      name: 'Pratama Widodo',
      rank: 'Sertu',
      role: Role.PRAJURIT,
      passwordHash: soldierPass,
    },
  });

  const posts = [
    { code: 'POS-01', name: 'Pos Alpha', latitude: -6.2088, longitude: 106.8456 },
    { code: 'POS-02', name: 'Pos Bravo', latitude: -6.21, longitude: 106.85 },
    { code: 'POS-03', name: 'Pos Charlie', latitude: -6.205, longitude: 106.84 },
  ];

  for (const post of posts) {
    await prisma.post.upsert({
      where: { code: post.code },
      update: post,
      create: post,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Seed berhasil.');
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
