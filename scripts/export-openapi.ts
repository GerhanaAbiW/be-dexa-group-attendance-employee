import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

async function exportOpenApi() {
  process.env.OPENAPI_GENERATION = 'true';
  process.env.DATABASE_URL ??= 'postgresql://postgres:postgres@localhost:5433/dexa_attendance';
  process.env.JWT_SECRET ??= 'openapi-generation-secret-at-least-32-characters';
  process.env.RABBITMQ_URL ??= 'amqp://guest:guest@localhost:5672';
  process.env.RMQ_ATTENDANCE_QUEUE ??= 'attendance.events';
  process.env.RMQ_MONITORING_QUEUE ??= 'monitoring.events';
  process.env.CORS_ORIGINS ??= 'http://localhost:3000';
  const { AppModule } = await import('../src/app.module');
  const { createOpenApiDocument } = await import('../src/swagger');
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const document = createOpenApiDocument(app);
  const directory = resolve('documentation');
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'openapi.json'), JSON.stringify(document, null, 2));
  await app.close();
}

void exportOpenApi().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
