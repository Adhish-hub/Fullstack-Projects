import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: 'http://localhost:5173',
  });

  configureApp(app);

  const port = Number(process.env.PORT ?? 3002);

  await app.listen(port);

  console.log(`Blogging Platform API running on port ${port}`);
}

bootstrap().catch((error) => {
  console.error('Application failed to start:', error);
  process.exit(1);
});



//author_id - 6b0fc627f79bd7b749a84bc9
//2 author_id - 6b0fc92810afd7f61d407378