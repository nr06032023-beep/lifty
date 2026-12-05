import { Body, Controller, Get, Inject, Post, Req, UnauthorizedException } from "@nestjs/common";

import type { AuthenticatedRequest } from "./authenticated-request.js";
import { AuthService } from "./auth.service.js";
import { PasskeyService } from "./passkey.service.js";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { ChangePasswordDto } from "./dto/change-password.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { LogoutDto } from "./dto/logout.dto.js";
import { RecoverPasswordDto } from "./dto/recover-password.dto.js";
import { RefreshTokenDto } from "./dto/refresh-token.dto.js";
import { VerifyEmailDto } from "./dto/verify-email.dto.js";

@Controller("core/auth")
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(PasskeyService) private readonly passkeys: PasskeyService
  ) {}

  @Post("login")
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }

  @Post("student-login")
  studentLogin(@Body() input: LoginDto) {
    return this.auth.studentLogin(input);
  }

  @Post("logout")
  logout(@Body() input: LogoutDto) {
    return this.auth.logout(input.refreshToken);
  }

  @Post("refresh")
  refresh(@Body() input: RefreshTokenDto) {
    return this.auth.refresh(input.refreshToken);
  }

  @Post("recover-password")
  recoverPassword(@Body() input: RecoverPasswordDto) {
    return this.auth.recoverPassword(input);
  }

  @Post("change-password")
  changePassword(@Body() input: ChangePasswordDto) {
    return this.auth.changePassword(input);
  }

  @Post("verify-email")
  verifyEmail(@Body() input: VerifyEmailDto) {
    return this.auth.verifyEmail(input);
  }

  @Get("me")
  me(@Req() request: AuthenticatedRequest) {
    if (!request.user) {
      throw new UnauthorizedException("Authenticated user is required.");
    }

    return request.user;
  }

  @Post("passkeys/register/options")
  passkeyRegistrationOptions(@Req() request: AuthenticatedRequest) {
    if (!request.user) throw new UnauthorizedException("Authenticated user is required.");
    return this.passkeys.registrationOptions(request.user);
  }

  @Post("passkeys/register/verify")
  passkeyRegistrationVerify(
    @Req() request: AuthenticatedRequest,
    @Body() input: { response: RegistrationResponseJSON; name?: string }
  ) {
    if (!request.user) throw new UnauthorizedException("Authenticated user is required.");
    return this.passkeys.verifyRegistration(request.user, input.response, input.name);
  }

  @Post("passkeys/authenticate/options")
  passkeyAuthenticationOptions(@Body() input: { email: string }) {
    return this.passkeys.authenticationOptions(input.email);
  }

  @Post("passkeys/authenticate/verify")
  passkeyAuthenticationVerify(
    @Body() input: { email: string; response: AuthenticationResponseJSON }
  ) {
    return this.passkeys.verifyAuthentication(input.email, input.response);
  }

  @Get("passkeys")
  listPasskeys(@Req() request: AuthenticatedRequest) {
    if (!request.user) throw new UnauthorizedException("Authenticated user is required.");
    return this.passkeys.list(request.user);
  }
}
