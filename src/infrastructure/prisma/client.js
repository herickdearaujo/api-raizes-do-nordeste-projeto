const { PrismaClient } = require('@prisma/client');

// Prisma centralizado evita múltiplas conexões.
const prisma = new PrismaClient();

module.exports = prisma;
