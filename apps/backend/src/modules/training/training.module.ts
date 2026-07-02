import { Module } from "@nestjs/common";

import { AuditService } from "../core/audit/audit.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { TrainingController } from "./training.controller.js";
import { TrainingService } from "./training.service.js";

@Module({
  imports: [PrismaModule],
  controllers: [TrainingController],
  providers: [AuditService, TrainingService]
})
export class TrainingModule {}
