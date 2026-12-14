require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const { seedIfEmpty } = require('./seed');

(async () => {
  try {
    await connectDB();
    await seedIfEmpty({ force: true });
    console.log('[SEED] Standalone seed completed.');
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[SEED] Failed:', err);
    process.exit(1);
  }
})();
