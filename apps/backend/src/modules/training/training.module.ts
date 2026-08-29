import { Module } from "@nestjs/common";

import { AuditService } from "../core/audit/audit.service.js";
import { CoreModule } from "../core/core.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { NutritionController } from "./nutrition.controller.js";
import { NutritionService } from "./nutrition.service.js";
import { TrainingController } from "./training.controller.js";
import { TrainingService } from "./training.service.js";

@Module({
  imports: [PrismaModule, CoreModule],
  controllers: [TrainingController, NutritionController],
  providers: [AuditService, TrainingService, NutritionService]
})
export class TrainingModule {}
