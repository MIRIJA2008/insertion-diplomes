const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('MotDePasse123', 10);
  await prisma.utilisateur.upsert({
    where: { email: 'admin@test.com' },
    update: { role: 'ADMIN' },
    create: {
      nom: 'Admin',
      email: 'admin@test.com',
      motDePasseHash: hash,
      role: 'ADMIN',
    },
  });
  console.log('ADMIN_OK');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());