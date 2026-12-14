require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { seedIfEmpty } = require('./utils/seed');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    await seedIfEmpty();

    app.listen(PORT, () => {
      console.log(`[SERVER] FARBORN // SIGNAL API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[SERVER] Fatal startup error:', err);
    process.exit(1);
  }
}

startServer();
