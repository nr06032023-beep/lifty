import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";

import { PrismaService } from "../../prisma/prisma.service.js";
import { type PublicUser, toPublicUser } from "../users/public-user.js";
import {
  addMinutes,
  createPlainToken,
  hashPassword,
  hashToken,
  verifyPassword
} from "./auth-tokens.js";
import type { ChangePasswordDto } from "./dto/change-password.dto.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RecoverPasswordDto } from "./dto/recover-password.dto.js";
import type { VerifyEmailDto } from "./dto/verify-email.dto.js";

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: PublicUser;
}

export interface StudentAuthResult extends AuthResult {
  student: {
    id: string;
    organizationId: string;
    firstName: string;
    lastName: string;
    email: string | null;
    status: string;
  };
}

@Injectable()
export class AuthService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async login(input: LoginDto): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: {
        memberships: {
          where: { status: "ACTIVE" },
          select: { id: true, organizationId: true, role: true, status: true }
        },
        studentProfiles: {
          where: { deletedAt: null },
          select: {
            id: true,
            organizationId: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true
          },
          take: 1
        },
        trainerProfiles: {
          where: { deletedAt: null },
          select: {
            id: true,
            organizationId: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true
          },
          take: 1
        }
      }
    });

    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    if (user.status === "DISABLED" || user.status === "ARCHIVED") {
      throw new UnauthorizedException("User is not allowed to sign in.");
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastAccessAt: new Date() },
      include: {
        memberships: {
          where: { status: "ACTIVE" },
          select: { id: true, organizationId: true, role: true, status: true }
        },
        studentProfiles: {
          where: { deletedAt: null },
          select: {
            id: true,
            organizationId: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true
          },
          take: 1
        },
        trainerProfiles: {
          where: { deletedAt: null },
          select: {
            id: true,
            organizationId: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true
          },
          take: 1
        }
      }
    });

    return this.createSession(updatedUser.id, toPublicUser(updatedUser));
  }

  async studentLogin(input: LoginDto): Promise<StudentAuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: {
        studentProfiles: {
          where: { deletedAt: null },
          take: 1
        }
      }
    });

    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const student = user.studentProfiles.at(0);

    if (!student || student.status !== "ACTIVE") {
      throw new UnauthorizedException("Student portal access is not allowed.");
    }

    if (user.status === "DISABLED" || user.status === "ARCHIVED") {
      throw new UnauthorizedException("User is not allowed to sign in.");
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastAccessAt: new Date() },
      include: {
        memberships: {
          where: { status: "ACTIVE" },
          select: { id: true, organizationId: true, role: true, status: true }
        },
        studentProfiles: {
          where: { deletedAt: null },
          select: {
            id: true,
            organizationId: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true
          },
          take: 1
        },
        trainerProfiles: {
          where: { deletedAt: null },
          select: {
            id: true,
            organizationId: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true
          },
          take: 1
        }
      }
    });
    const session = await this.createSession(updatedUser.id, toPublicUser(updatedUser));

    return { ...session, student: updatedUser.studentProfiles.at(0) ?? student };
  }

  async logout(refreshToken: string): Promise<{ success: true }> {
    await this.prisma.authSession.updateMany({
      where: {
        refreshTokenHash: await hashToken(refreshToken),
        revokedAt: null
      },
      data: { revokedAt: new Date() }
    });

    return { success: true };
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    const refreshTokenHash = await hashToken(refreshToken);
    const session = await this.prisma.authSession.findUnique({
      where: { refreshTokenHash },
      include: {
        user: {
          include: {
            memberships: {
              where: { status: "ACTIVE" },
              select: { id: true, organizationId: true, role: true, status: true }
            },
            studentProfiles: {
              where: { deletedAt: null },
              select: {
                id: true,
                organizationId: true,
                firstName: true,
                lastName: true,
                email: true,
                status: true
              },
              take: 1
            },
            trainerProfiles: {
              where: { deletedAt: null },
              select: {
                id: true,
                organizationId: true,
                firstName: true,
                lastName: true,
                email: true,
                status: true
              },
              take: 1
            }
          }
        }
      }
    });

    if (!session || session.revokedAt || session.refreshExpiresAt <= new Date()) {
      throw new UnauthorizedException("Refresh token is invalid.");
    }

    await this.prisma.authSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() }
    });

    return this.createSession(session.userId, toPublicUser(session.user));
  }

  async recoverPassword(input: RecoverPasswordDto): Promise<{ success: true }> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      select: { id: true }
    });

    if (user) {
      const token = createPlainToken();

      await this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: await hashToken(token),
          expiresAt: addMinutes(new Date(), 30)
        }
      });
    }

    return { success: true };
  }

  async changePassword(input: ChangePasswordDto): Promise<{ success: true }> {
    const tokenHash = await hashToken(input.resetToken);
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash }
    });

    if (!resetToken || resetToken.usedAt || resetToken.expiresAt <= new Date()) {
      throw new UnauthorizedException("Password reset token is invalid.");
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash: await hashPassword(input.newPassword), status: "ACTIVE" }
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() }
      }),
      this.prisma.authSession.updateMany({
        where: { userId: resetToken.userId, revokedAt: null },
        data: { revokedAt: new Date() }
      })
    ]);

    return { success: true };
  }

  async verifyEmail(input: VerifyEmailDto): Promise<{ success: true }> {
    const verificationToken = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash: await hashToken(input.verificationToken) }
    });

    if (
      !verificationToken ||
      verificationToken.usedAt ||
      verificationToken.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException("Email verification token is invalid.");
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: verificationToken.userId },
        data: { status: "ACTIVE" }
      }),
      this.prisma.emailVerificationToken.update({
        where: { id: verificationToken.id },
        data: { usedAt: new Date() }
      })
    ]);

    return { success: true };
  }

  async validateAccessToken(accessToken: string): Promise<PublicUser> {
    const session = await this.prisma.authSession.findUnique({
      where: { accessTokenHash: await hashToken(accessToken) },
      include: {
        user: {
          include: {
            memberships: {
              where: { status: "ACTIVE" },
              select: { id: true, organizationId: true, role: true, status: true }
            },
            studentProfiles: {
              where: { deletedAt: null },
              select: {
                id: true,
                organizationId: true,
                firstName: true,
                lastName: true,
                email: true,
                status: true
              },
              take: 1
            },
            trainerProfiles: {
              where: { deletedAt: null },
              select: {
                id: true,
                organizationId: true,
                firstName: true,
                lastName: true,
                email: true,
                status: true
              },
              take: 1
            }
          }
        }
      }
    });

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException("Access token is invalid.");
    }

    return toPublicUser(session.user);
  }

  async createSessionForUser(userId: string): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          where: { status: "ACTIVE" },
          select: { id: true, organizationId: true, role: true, status: true }
        },
        studentProfiles: { where: { deletedAt: null }, take: 1 },
        trainerProfiles: { where: { deletedAt: null }, take: 1 }
      }
    });
    if (!user || user.status === "DISABLED" || user.status === "ARCHIVED")
      throw new UnauthorizedException("User is not allowed to sign in.");
    await this.prisma.user.update({ where: { id: userId }, data: { lastAccessAt: new Date() } });
    return this.createSession(userId, toPublicUser(user));
  }

  private async createSession(userId: string, user: PublicUser): Promise<AuthResult> {
    const accessToken = createPlainToken();
    const refreshToken = createPlainToken();

    await this.prisma.authSession.create({
      data: {
        userId,
        accessTokenHash: await hashToken(accessToken),
        refreshTokenHash: await hashToken(refreshToken),
        expiresAt: addMinutes(new Date(), 15),
        refreshExpiresAt: addMinutes(new Date(), 60 * 24 * 30)
      }
    });

    return { accessToken, refreshToken, user };
  }
}
