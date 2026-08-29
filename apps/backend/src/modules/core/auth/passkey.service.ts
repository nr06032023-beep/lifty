import { BadRequestException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse
} from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { PublicUser } from "../users/public-user.js";
import { AuthService } from "./auth.service.js";

const rpName = process.env.WEBAUTHN_RP_NAME ?? "Lifty";
const rpID = process.env.WEBAUTHN_RP_ID ?? "localhost";
const origin = process.env.WEBAUTHN_ORIGIN ?? "http://localhost:5173";

@Injectable()
export class PasskeyService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuthService) private readonly auth: AuthService
  ) {}
  async registrationOptions(user: PublicUser) {
    const credentials = await this.prisma.passkeyCredential.findMany({
      where: { userId: user.id }
    });
    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userName: user.email,
      userDisplayName: `${user.firstName} ${user.lastName}`,
      attestationType: "none",
      authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
      excludeCredentials: credentials.map((item) => ({ id: item.id }))
    });
    await this.saveChallenge(user.id, options.challenge, "register");
    return options;
  }
  async verifyRegistration(user: PublicUser, response: RegistrationResponseJSON, name?: string) {
    const challenge = await this.consumeChallenge(user.id, "register");
    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID
    });
    if (!verification.verified || !verification.registrationInfo)
      throw new BadRequestException("Passkey verification failed.");
    const info = verification.registrationInfo;
    await this.prisma.passkeyCredential.upsert({
      where: { id: info.credential.id },
      create: {
        id: info.credential.id,
        userId: user.id,
        publicKey: Buffer.from(info.credential.publicKey),
        counter: BigInt(info.credential.counter),
        transports: JSON.stringify(response.response.transports ?? []),
        deviceType: info.credentialDeviceType,
        backedUp: info.credentialBackedUp,
        name: name ?? "Passkey"
      },
      update: {
        publicKey: Buffer.from(info.credential.publicKey),
        counter: BigInt(info.credential.counter)
      }
    });
    return { verified: true };
  }
  async authenticationOptions(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { passkeys: true }
    });
    if (!user?.passkeys.length) throw new UnauthorizedException("No passkeys available.");
    const options = await generateAuthenticationOptions({
      rpID,
      userVerification: "preferred",
      allowCredentials: user.passkeys.map((item) => ({ id: item.id }))
    });
    await this.saveChallenge(user.id, options.challenge, "authenticate");
    return options;
  }
  async verifyAuthentication(email: string, response: AuthenticationResponseJSON) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { passkeys: true }
    });
    const credential = user?.passkeys.find((item) => item.id === response.id);
    if (!user || !credential) throw new UnauthorizedException("Passkey is unknown.");
    const challenge = await this.consumeChallenge(user.id, "authenticate");
    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: credential.id,
        publicKey: new Uint8Array(credential.publicKey),
        counter: Number(credential.counter)
      }
    });
    if (!verification.verified) throw new UnauthorizedException("Passkey verification failed.");
    await this.prisma.passkeyCredential.update({
      where: { id: credential.id },
      data: { counter: BigInt(verification.authenticationInfo.newCounter), lastUsedAt: new Date() }
    });
    return this.auth.createSessionForUser(user.id);
  }
  async list(user: PublicUser) {
    return this.prisma.passkeyCredential.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        createdAt: true,
        lastUsedAt: true,
        deviceType: true,
        backedUp: true
      }
    });
  }
  private async saveChallenge(userId: string, challenge: string, purpose: string) {
    await this.prisma.webAuthnChallenge.deleteMany({ where: { userId, purpose } });
    await this.prisma.webAuthnChallenge.create({
      data: { userId, challenge, purpose, expiresAt: new Date(Date.now() + 5 * 60_000) }
    });
  }
  private async consumeChallenge(userId: string, purpose: string): Promise<string> {
    const row = await this.prisma.webAuthnChallenge.findFirst({
      where: { userId, purpose, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" }
    });
    if (!row) throw new BadRequestException("Passkey challenge expired.");
    await this.prisma.webAuthnChallenge.delete({ where: { id: row.id } });
    return row.challenge;
  }
}
