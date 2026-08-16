import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import type { Request, Response } from 'express';
import { AppModule } from './app.module';

// Serverless entry point for Vercel. Unlike main.ts (which calls app.listen for
// local/traditional hosting), here we build the Nest app once, call app.init()
// instead of listen(), and hand the underlying Express instance each incoming
// request. The instance is cached across warm invocations so we only pay the
// bootstrap cost on cold starts.
let cachedServer: ((req: Request, res: Response) => void) | undefined;
let bootstrapPromise: Promise<(req: Request, res: Response) => void> | undefined;

async function bootstrap(): Promise<(req: Request, res: Response) => void> {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  });
  await app.init();
  return app.getHttpAdapter().getInstance() as (
    req: Request,
    res: Response,
  ) => void;
}

export default async function handler(
  req: Request,
  res: Response,
): Promise<void> {
  if (!cachedServer) {
    // Guard against concurrent cold-start invocations bootstrapping twice.
    bootstrapPromise ??= bootstrap();
    cachedServer = await bootstrapPromise;
  }
  cachedServer(req, res);
}
