import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { AdvancedController } from "./advanced.controller.js";
import { AdvancedService } from "./advanced.service.js";

@Module({
  imports: [PrismaModule],
  controllers: [AdvancedController],
  providers: [AdvancedService]
})
export class AdvancedModule {}
