import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { AuditService } from "./audit/audit.service.js";
import { AuthController } from "./auth/auth.controller.js";
import { AuthMiddleware } from "./auth/auth.middleware.js";
import { AuthService } from "./auth/auth.service.js";
import { PermissionsGuard } from "./auth/permissions.guard.js";
import { DashboardController } from "./dashboard/dashboard.controller.js";
import { DashboardService } from "./dashboard/dashboard.service.js";
import { OrganizationsController } from "./organizations/organizations.controller.js";
import { OrganizationsService } from "./organizations/organizations.service.js";
import { RolesController } from "./roles/roles.controller.js";
import { RolesService } from "./roles/roles.service.js";
import { UsersController } from "./users/users.controller.js";
import { UsersService } from "./users/users.service.js";

@Module({
  imports: [PrismaModule],
  controllers: [
    AuthController,
    DashboardController,
    OrganizationsController,
    RolesController,
    UsersController
  ],
  providers: [
    AuditService,
    AuthMiddleware,
    AuthService,
    DashboardService,
    OrganizationsService,
    PermissionsGuard,
    RolesService,
    UsersService
  ]
})
export class CoreModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(AuthMiddleware)
      .exclude(
        { path: "core/auth/login", method: RequestMethod.POST },
        { path: "core/auth/student-login", method: RequestMethod.POST },
        { path: "core/auth/refresh", method: RequestMethod.POST },
        { path: "core/auth/recover-password", method: RequestMethod.POST },
        { path: "core/auth/change-password", method: RequestMethod.POST },
        { path: "core/auth/verify-email", method: RequestMethod.POST },
        { path: "core/users", method: RequestMethod.POST },
        { path: "core/organizations", method: RequestMethod.POST },
        { path: "core/organizations/:organizationId/memberships", method: RequestMethod.POST }
      )
      .forRoutes("core");
  }
}
