import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit(): Promise<void> {
    if (!process.env.DATABASE_URL) {
      this.logger.warn("DATABASE_URL is not defined. Database connection was skipped.");
      return;
    }

    await this.$connect();
    this.logger.log("Database connection initialized.");
  }

  async onModuleDestroy(): Promise<void> {
    if (!process.env.DATABASE_URL) {
      return;
    }

    await this.$disconnect();
  }
}
