import {
  Body, Controller, Get, Post, Req, Res, UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';

const COOKIE_NAME = 'refresh_token';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private cookieOptions() {
    const production = this.config.get('NODE_ENV') === 'production';
    return {
      httpOnly: true,
      secure: production,
      sameSite: 'strict' as const,
      path: '/api/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };
  }

  @Public()
  @Post('register')
  register(@Body() dto: CreateUserDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.auth.login(dto);
    res.cookie(COOKIE_NAME, tokens.refreshToken, this.cookieOptions());
    return { accessToken: tokens.accessToken };
  }

  @Public()
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw new UnauthorizedException('Refresh token cookie missing');
    const tokens = await this.auth.refresh(token);
    res.cookie(COOKIE_NAME, tokens.refreshToken, this.cookieOptions());
    return { accessToken: tokens.accessToken };
  }

  @Post('logout')
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logout(user.userId);
    res.clearCookie(COOKIE_NAME, {
      ...this.cookieOptions(),
      maxAge: undefined,
    });
    return { message: 'Logged out successfully' };
  }
}
