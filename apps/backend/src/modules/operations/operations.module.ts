import { Module } from "@nestjs/common";

import { AuditService } from "../core/audit/audit.service.js";
import { CoreModule } from "../core/core.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { OperationsController } from "./operations.controller.js";
import { OperationsService } from "./operations.service.js";

@Module({
  imports: [PrismaModule, CoreModule],
  controllers: [OperationsController],
  providers: [AuditService, OperationsService]
})
export class OperationsModule {}
