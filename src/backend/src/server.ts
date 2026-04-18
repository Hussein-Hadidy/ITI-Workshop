import { env } from './config/env';
import { connectDB } from './config/db';
import { createApp } from './app';
import { seedAdmin } from './utils/seedAdmin';

async function main(): Promise<void> {
  await connectDB();
  await seedAdmin();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Server listening on :${env.port}`);
  });
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
