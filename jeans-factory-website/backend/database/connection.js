// ============================================================
// Database Connection Manager — PostgreSQL + MongoDB
// Denim Masters Jeans Factory
// ============================================================

const mongoose = require('mongoose');
const { PrismaClient } = require('@prisma/client');

let prisma;

function getPrisma() {
  if (!prisma) {
    prisma = new PrismaClient();
  }
  return prisma;
}

async function connectPostgres() {
  try {
    const client = getPrisma();
    await client.$connect();
    console.log('PostgreSQL Connected via Prisma');
    return client;
  } catch (err) {
    console.error('PostgreSQL connection failed:', err.message);
  }
}

async function connectMongo() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/jeans-factory';
    await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.error(`MongoDB Connection Error: ${err.message}`);
  }
}

async function connectAll() {
  await Promise.all([connectPostgres(), connectMongo()]);
}

async function disconnectAll() {
  if (prisma) await prisma.$disconnect();
  await mongoose.disconnect();
  console.log('Databases Disconnected');
}

function setupGracefulShutdown() {
  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Closing database connections...`);
    await disconnectAll();
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

module.exports = { getPrisma, connectPostgres, connectMongo, connectAll, disconnectAll, setupGracefulShutdown };
