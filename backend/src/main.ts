import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  app.enableCors({
    origin: [
      config.get<string>('frontendUrl') || 'http://localhost:3002',
      'http://localhost:3002',
      'http://127.0.0.1:3002',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ],
    credentials: true,
  });

  const port = config.get<number>('port') || 3001;
  await app.listen(port);
  console.log(`NestJS backend listening on http://0.0.0.0:${port}/api`);
}
bootstrap();
