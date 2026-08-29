import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { AuditService } from "./audit/audit.service.js";
import { AuthController } from "./auth/auth.controller.js";
import { AuthMiddleware } from "./auth/auth.middleware.js";
import { AuthService } from "./auth/auth.service.js";
import { PasskeyService } from "./auth/passkey.service.js";
import { OrganizationGuard } from "./auth/organization.guard.js";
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
    PasskeyService,
    DashboardService,
    OrganizationGuard,
    OrganizationsService,
    PermissionsGuard,
    RolesService,
    UsersService
  ],
  exports: [AuthMiddleware, AuthService, OrganizationGuard]
})
export class CoreModule {}
