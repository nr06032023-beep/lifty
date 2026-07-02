import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { LaunchController } from "./launch.controller.js";
import { LaunchService } from "./launch.service.js";

@Module({
  imports: [PrismaModule],
  controllers: [LaunchController],
  providers: [LaunchService]
})
export class LaunchModule {}
