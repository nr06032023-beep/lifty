import { Module } from "@nestjs/common";

import { CoreModule } from "../core/core.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { AdvancedController } from "./advanced.controller.js";
import { AdvancedService } from "./advanced.service.js";

@Module({
  imports: [PrismaModule, CoreModule],
  controllers: [AdvancedController],
  providers: [AdvancedService]
})
export class AdvancedModule {}
