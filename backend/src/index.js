import connectDB from './config/db-config.js';
import { PORT } from './config/server-config.js';
import app from './app.js';

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
