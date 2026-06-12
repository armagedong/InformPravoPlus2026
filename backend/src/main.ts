import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

function installBigIntJsonSerialization() {
  const proto = BigInt.prototype as unknown as { toJSON?: () => string };
  if (proto.toJSON) return;

  Object.defineProperty(proto, 'toJSON', {
    value: function (this: bigint) {
      return this.toString();
    },
    configurable: true,
    enumerable: false,
    writable: true,
  });
}

async function bootstrap() {
  // Prisma can return bigint fields; JSON.stringify cannot serialize them by default.
  installBigIntJsonSerialization();

  const app = await NestFactory.create(AppModule);
  const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
