import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { AdvancedModule } from "../advanced/advanced.module.js";
import { CoreModule } from "../core/core.module.js";
import { LaunchModule } from "../launch/launch.module.js";
import { OperationsModule } from "../operations/operations.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { TrainingModule } from "../training/training.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env"]
    }),
    PrismaModule,
    AdvancedModule,
    LaunchModule,
    CoreModule,
    OperationsModule,
    TrainingModule
  ]
})
export class AppModule {}
