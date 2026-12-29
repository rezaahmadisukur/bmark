import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/infra/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { randomBytes } from 'crypto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.prismaService.user.findUnique({
      where: {
        email: registerDto.email,
      },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const user = await this.prismaService.user.create({
      data: {
        email: registerDto.email,
        password: hashedPassword,
        name: registerDto.name || registerDto.email.split('@')[0],
      },
    });

    return this.issueTokens(user);
  }

  async login(loginDto: LoginDto) {
    const user = await this.prismaService.user.findUnique({
      where: {
        email: loginDto.email,
      },
    });

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueTokens(user);
  }

  async refresh(refreshTokenDto: RefreshTokenDto) {
    const stored = await this.prismaService.refreshToken.findUnique({
      where: {
        token: refreshTokenDto.refreshToken,
      },
    });

    if (!stored) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (stored.expiresAt < new Date()) {
      // Token expired — hapus row biar gak bisa dipake lagi (cleanup)
      await this.prismaService.refreshToken.delete({
        where: { id: stored.id },
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = await this.prismaService.user.findUnique({
      where: { id: stored.userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Rotation: issue new pair, trus delete old token (supaya auth token lama
    // gak bisa dipake ulang — jika tadi tau, berarti kena theft detection).
    const tokens = await this.issueTokens(user);

    await this.prismaService.refreshToken.delete({
      where: { id: stored.id },
    });

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async logout(refreshToken: string) {
    // Revoke refresh token: hapus row dari DB supaya gak bisa refresh ulang
    await this.prismaService.refreshToken.deleteMany({
      where: { token: refreshToken },
    });

    return { success: true };
  }

  async validateOAuthLogin(profile: {
    email: string;
    name: string;
    avatar?: string;
    provider: string;
    providerId: string;
  }) {
    let user = await this.prismaService.user.findUnique({
      where: { email: profile.email },
    });

    if (!user) {
      user = await this.prismaService.user.create({
        data: {
          email: profile.email,
          name: profile.name,
          avatar: profile.avatar,
          provider: profile.provider,
          providerId: profile.providerId,
        },
      });
    } else {
      await this.prismaService.user.update({
        where: { id: user.id },
        data: {
          provider: profile.provider,
          providerId: profile.providerId,
          avatar: profile.avatar || user.avatar,
        },
      });
    }

    return this.issueTokens(user);
  }

  private generateRefreshToken(): string {
    // Opaque random string (128 hex chars) — bukan JWT, supaya bisa di-revoke
    return randomBytes(64).toString('hex');
  }

  private async issueTokens(user: { id: string; email: string; name: string }) {
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
    });

    const refreshToken = this.generateRefreshToken();

    // Parse JWT_REFRESH_EXPIRES_IN (e.g. "7d") → days; fallback 7 if invalid
    const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN ?? '7d';
    const daysMatch = expiresIn.match(/^(\d+)/);
    const days = daysMatch ? parseInt(daysMatch[1], 10) : 7;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    await this.prismaService.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: expiresAt,
      },
    });

    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }
}
