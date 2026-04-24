import { env } from './config/env';
import { connectDB } from './config/db';
import { createApp } from './app';

async function main(): Promise<void> {
  await connectDB();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Server listening on :${env.port}`);
  });
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
