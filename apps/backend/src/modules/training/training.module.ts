import { Module } from "@nestjs/common";

import { AuditService } from "../core/audit/audit.service.js";
import { CoreModule } from "../core/core.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { TrainingController } from "./training.controller.js";
import { TrainingService } from "./training.service.js";

@Module({
  imports: [PrismaModule, CoreModule],
  controllers: [TrainingController],
  providers: [AuditService, TrainingService]
})
export class TrainingModule {}
