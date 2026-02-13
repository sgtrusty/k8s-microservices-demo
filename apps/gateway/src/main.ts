import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const protocol = process.env.GW_USE_HTTPS === 'true' ? 'https' : 'http';
  const hostname = process.env.GW_HOSTNAME || 'localhost';
  const port = process.env.GW_PORT ? `:${process.env.GW_PORT}` : '';
  const gatewayUrl = `${protocol}://${hostname}${port}`;
  app.enableCors({
    origin: [gatewayUrl],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
    ],
  });

  app.enableShutdownHooks();
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );
  app.use(cookieParser());
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
