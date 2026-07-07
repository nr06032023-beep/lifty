import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { AdvancedModule } from "../advanced/advanced.module.js";
import { CoreModule } from "../core/core.module.js";
import { AuthMiddleware } from "../core/auth/auth.middleware.js";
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
    CoreModule,
    AdvancedModule,
    LaunchModule,
    OperationsModule,
    TrainingModule
  ]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(AuthMiddleware)
      .exclude(
        // Auth público
        { path: "core/auth/login", method: RequestMethod.POST },
        { path: "core/auth/student-login", method: RequestMethod.POST },
        { path: "core/auth/refresh", method: RequestMethod.POST },
        { path: "core/auth/recover-password", method: RequestMethod.POST },
        { path: "core/auth/change-password", method: RequestMethod.POST },
        { path: "core/auth/verify-email", method: RequestMethod.POST },
        { path: "v1/core/auth/login", method: RequestMethod.POST },
        { path: "v1/core/auth/student-login", method: RequestMethod.POST },
        { path: "v1/core/auth/refresh", method: RequestMethod.POST },
        { path: "v1/core/auth/recover-password", method: RequestMethod.POST },
        { path: "v1/core/auth/change-password", method: RequestMethod.POST },
        { path: "v1/core/auth/verify-email", method: RequestMethod.POST },
        // Registro inicial sin sesión
        { path: "core/users", method: RequestMethod.POST },
        { path: "core/organizations", method: RequestMethod.POST },
        { path: "core/organizations/:organizationId/memberships", method: RequestMethod.POST },
        { path: "v1/core/users", method: RequestMethod.POST },
        { path: "v1/core/organizations", method: RequestMethod.POST },
        { path: "v1/core/organizations/:organizationId/memberships", method: RequestMethod.POST },
        // Formulario de contacto comercial (landing page pública)
        { path: "launch/commercial-contacts", method: RequestMethod.POST },
        { path: "v1/launch/commercial-contacts", method: RequestMethod.POST }
      )
      .forRoutes("*");
  }
}
