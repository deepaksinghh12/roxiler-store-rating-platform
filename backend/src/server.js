import app from './app.js';
import prisma from './config/db.js';

const PORT = process.env.PORT || 5000;

async function main() {
  try {
    // Test the database connection
    await prisma.$connect();
    console.log('Successfully connected to the PostgreSQL database via Prisma client.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

main();
