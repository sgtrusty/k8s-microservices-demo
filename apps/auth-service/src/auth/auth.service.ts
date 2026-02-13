import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RpcException } from '@nestjs/microservices';
import {
  AppLogger,
  AuthEvents,
  CommonConfigService,
  type IEntityUser,
} from '@sgtrusty/common';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

import { IGoogleUser } from './auth.type';

const MAGIC_VARS = {
  HANDSHAKE_URL: 'https://oauth2.googleapis.com/token',
  USERINFO_URL: 'https://www.googleapis.com/oauth2/v3/userinfo',
};

interface GoogleAuthErrorResponse {
  error: string;
  error_description?: string;
  message?: string;
}

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
  id_token?: string;
  refresh_token?: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new AppLogger(AuthService.name, true);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly commonConfig: CommonConfigService,
  ) {}

  async processGoogleLogin(code: string) {
    try {
      const tokenResponse = await firstValueFrom(
        this.httpService.post<GoogleTokenResponse>(MAGIC_VARS.HANDSHAKE_URL, {
          code,
          client_id: this.configService.get<string>('GOOGLE_CLIENT_ID'),
          client_secret: this.configService.get<string>('GOOGLE_CLIENT_SECRET'),
          redirect_uri: this.commonConfig.getRedirectUrl(
            '/auth/validate/google',
          ),
          grant_type: 'authorization_code',
        }),
      ).catch((err) => {
        if (isAxiosError(err)) {
          const googleError = err.response?.data as
            | GoogleAuthErrorResponse
            | undefined;
          this.logger.error('Google Token Exchange Failed', googleError);

          throw new RpcException({
            status: 'error',
            message:
              googleError?.error_description ??
              googleError?.message ??
              'Invalid or expired Google code',
            code: googleError?.error ?? 'GOOGLE_AUTH_ERROR',
            details: googleError,
          });
        }

        // Fallback for non-http errors (coding errors, timeouts)
        this.logger.error('Internal Auth Error', err);
        throw new RpcException('Internal server error during Google exchange');
      });

      const accessToken = tokenResponse.data.access_token;
      const { data: googleUser } = await firstValueFrom(
        this.httpService.get<IGoogleUser>(MAGIC_VARS.USERINFO_URL, {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
      ).catch((err) => {
        throw this.logger.handleRpcError(
          'Failed to fetch user info from Google',
          err,
        );
      });

      return this.sanitizeUser(googleUser);
    } catch (err) {
      throw this.logger.handleRpcError(AuthEvents.VALIDATE_GOOGLE, err);
    }
  }

  sanitizeUser(googleUser: IGoogleUser): IEntityUser {
    return {
      email: googleUser.email,
      googleId: googleUser.sub,
      firstName: googleUser.given_name,
      lastName: googleUser.family_name,
      avatarUrl: googleUser.picture,
    };
  }
}
