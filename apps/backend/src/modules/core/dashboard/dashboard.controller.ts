import { Controller, Get, Inject, Query } from "@nestjs/common";

import { DashboardService } from "./dashboard.service.js";

@Controller("core/dashboard")
export class DashboardController {
  constructor(@Inject(DashboardService) private readonly dashboard: DashboardService) {}

  @Get()
  summary(@Query("organizationId") organizationId: string) {
    return this.dashboard.getSummary(organizationId);
  }
}
