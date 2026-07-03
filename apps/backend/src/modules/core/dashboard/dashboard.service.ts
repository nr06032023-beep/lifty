import { Inject, Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../../prisma/prisma.service.js";

@Injectable()
export class DashboardService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async getSummary(organizationId: string) {
    const organization = await this.prisma.organization.findFirst({
      where: { id: organizationId, deletedAt: null }
    });

    if (!organization) {
      throw new NotFoundException("Organization was not found.");
    }

    const [trainersCount, activeMembershipsCount] = await Promise.all([
      this.prisma.membership.count({
        where: { organizationId, role: "TRAINER", status: "ACTIVE" }
      }),
      this.prisma.membership.count({
        where: { organizationId, status: "ACTIVE" }
      })
    ]);

    return {
      organization,
      studentsCount: 0,
      trainersCount,
      activeMembershipsCount,
      upcomingExpirationsCount: 0,
      quickActions: [
        { label: "Crear usuario", path: "/users/new" },
        { label: "Configurar gimnasio", path: "/organizations/settings" },
        { label: "Gestionar roles", path: "/roles" }
      ]
    };
  }
}
