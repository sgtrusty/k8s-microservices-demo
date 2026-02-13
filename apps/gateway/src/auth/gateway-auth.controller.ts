import {
  Controller,
  Get,
  Headers,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { BrokerGuard } from 'src/broker/broker.guard';

import { Public } from './decorators/public.decorator';
import { COOKIE_NAMES, getCookieOptions } from './gateway-auth.constants';
import { GatewayAuthService } from './gateway-auth.service';

@UseGuards(BrokerGuard)
@Controller('auth')
export class GatewayAuthController {
  private readonly isHttps = process.env.GW_USE_HTTPS === 'true';

  constructor(private readonly authService: GatewayAuthService) {}

  @Get('status')
  handleStatus(
    @Headers('x-user-id') userId: string | undefined,
    @Res() res: Response,
  ) {
    if (!userId) {
      return res.status(401).json({
        status: 'un-authenticated',
        timestamp: new Date().toISOString(),
      });
    }
    return res.status(200).json({
      status: 'authenticated',
      timestamp: new Date().toISOString(),
    });
  }

  @Get('logout')
  handleLogout(@Res() res: Response) {
    res.clearCookie(COOKIE_NAMES.JWT, getCookieOptions(this.isHttps, true));
    res.clearCookie(
      COOKIE_NAMES.LOGGED_IN,
      getCookieOptions(this.isHttps, false),
    );

    return res.redirect('/');
  }

  @Public()
  @Get('login/google')
  handleGoogleLogin(
    @Headers('x-user-id') userId: string | undefined,
    @Res() res: Response,
  ) {
    if (userId) return res.redirect('/profile');
    return res.redirect(this.authService.getGoogleAuthUrl());
  }

  @Public()
  @Get('validate/google')
  async handleGoogleValidate(
    @Query('error') error: string,
    @Query('code') code: string,
    @Res() res: Response,
  ) {
    if (error || !code) {
      return res.redirect(`/login/?problem=${error ?? 'no_code'}`);
    }

    const { token } = await this.authService.validateGoogleCode(code);

    res.cookie(COOKIE_NAMES.JWT, token, getCookieOptions(this.isHttps, true));
    res.cookie(
      COOKIE_NAMES.LOGGED_IN,
      'true',
      getCookieOptions(this.isHttps, false),
    );

    return res.redirect(`/profile?token=${token}`);
  }
}
