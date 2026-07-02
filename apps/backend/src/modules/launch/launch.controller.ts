import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";

import type {
  CommercialContactDto,
  HelpArticleDto,
  LaunchSubscriptionDto,
  OnboardingProgressDto,
  ProductionValidationDto,
  ReleaseNoteDto,
  SubscriptionPaymentDto
} from "./dto/launch.dto.js";
import { LaunchService } from "./launch.service.js";

@Controller("launch")
export class LaunchController {
  constructor(@Inject(LaunchService) private readonly launch: LaunchService) {}

  @Get("readiness") readiness() {
    return this.launch.readiness();
  }

  @Post("subscriptions") upsertSubscription(@Body() input: LaunchSubscriptionDto) {
    return this.launch.upsertSubscription(input);
  }

  @Get("subscriptions") listSubscriptions() {
    return this.launch.listSubscriptions();
  }

  @Patch("subscriptions/:organizationId/status") setSubscriptionStatus(
    @Param("organizationId") organizationId: string,
    @Body("status") status: string
  ) {
    return this.launch.setSubscriptionStatus(organizationId, status);
  }

  @Post("subscription-payments") createPayment(@Body() input: SubscriptionPaymentDto) {
    return this.launch.createPayment(input);
  }

  @Post("onboarding") upsertOnboarding(@Body() input: OnboardingProgressDto) {
    return this.launch.upsertOnboarding(input);
  }

  @Get("onboarding/:organizationId") onboarding(@Param("organizationId") organizationId: string) {
    return this.launch.onboarding(organizationId);
  }

  @Post("help/articles") createHelpArticle(@Body() input: HelpArticleDto) {
    return this.launch.createHelpArticle(input);
  }

  @Get("help/articles") helpCenter(@Query("role") role?: string) {
    return this.launch.helpCenter(role);
  }

  @Post("release-notes") createReleaseNote(@Body() input: ReleaseNoteDto) {
    return this.launch.createReleaseNote(input);
  }

  @Get("release-notes") releaseNotes() {
    return this.launch.releaseNotes();
  }

  @Post("validation") upsertValidation(@Body() input: ProductionValidationDto) {
    return this.launch.upsertValidation(input);
  }

  @Get("validation") validationChecklist() {
    return this.launch.validationChecklist();
  }

  @Post("commercial-contacts") createCommercialContact(@Body() input: CommercialContactDto) {
    return this.launch.createCommercialContact(input);
  }
}
