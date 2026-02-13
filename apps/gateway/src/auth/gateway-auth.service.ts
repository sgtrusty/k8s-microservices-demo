import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ClientKafka } from '@nestjs/microservices';
import {
  AppLogger,
  AuthEvents,
  CommonConfigService,
  type IEntityUser,
  UserEvents,
} from '@sgtrusty/common';
import { firstValueFrom } from 'rxjs';
import { AppBroker } from 'src/broker/broker.constants';

@Injectable()
export class GatewayAuthService {
  private readonly logger = new AppLogger(GatewayAuthService.name);

  constructor(
    @Inject(AppBroker.KAFKA) private readonly brokerService: ClientKafka,
    private configService: ConfigService,
    private commonConfig: CommonConfigService,
    private jwtService: JwtService,
  ) {}

  getGoogleAuthUrl(): string {
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set(
      'client_id',
      this.configService.get('GOOGLE_CLIENT_ID') ?? '',
    );
    url.searchParams.set(
      'redirect_uri',
      this.commonConfig.getRedirectUrl('/auth/validate/google') ?? '',
    );
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('access_type', 'offline');
    return url.toString();
  }

  async validateGoogleCode(
    code: string,
  ): Promise<{ token: string; user: IEntityUser }> {
    try {
      const authUser = await firstValueFrom(
        this.brokerService.send<IEntityUser>(AuthEvents.VALIDATE_GOOGLE, {
          code,
        }),
      );
      this.brokerService.emit(UserEvents.USER_VALIDATE, authUser);

      const token = this.jwtService.sign({
        email: authUser.email,
        sub: authUser.googleId,
      });

      return { token, user: authUser };
    } catch (err) {
      throw this.logger.handleRpcError(AuthEvents.VALIDATE_GOOGLE, err);
    }
  }
}
