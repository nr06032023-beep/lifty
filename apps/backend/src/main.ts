import "reflect-metadata";

import { ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import type { NextFunction, Request, Response } from "express";
import helmet from "helmet";

import { AppModule } from "./modules/app/app.module.js";
import { GlobalExceptionFilter } from "./shared/filters/global-exception.filter.js";

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function productionSecurityMiddleware(config: ConfigService) {
  const requireHttps = config.get<string>("REQUIRE_HTTPS") === "true";
  const windowMs = Number(config.get<string>("RATE_LIMIT_WINDOW_MS") ?? "60000");
  const maxRequests = Number(config.get<string>("RATE_LIMIT_MAX") ?? "300");

  return (request: Request, response: Response, next: NextFunction) => {
    if (requireHttps && request.headers["x-forwarded-proto"] !== "https") {
      response.status(426).json({ message: "HTTPS is required." });
      return;
    }

    const now = Date.now();
    const key = request.ip ?? "unknown";
    const current = rateLimitStore.get(key);
    const bucket =
      current && current.resetAt > now ? current : { count: 0, resetAt: now + windowMs };
    bucket.count += 1;
    rateLimitStore.set(key, bucket);

    if (bucket.count > maxRequests) {
      response.status(429).json({ message: "Too many requests." });
      return;
    }

    next();
  };
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  const port = config.get<number>("PORT") ?? 3000;
  const corsOrigin = config.get<string>("CORS_ORIGIN");

  app.use(helmet());
  app.use(productionSecurityMiddleware(config));
  app.enableCors({
    origin: corsOrigin ? corsOrigin.split(",").map((origin) => origin.trim()) : true,
    credentials: true
  });
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1"
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );
  app.useGlobalFilters(new GlobalExceptionFilter());

  await app.listen(port);
}

void bootstrap();
