import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CommonConfigService {
  constructor(private configService: ConfigService) {}

  /**
   * Uses environment variables to get a base URL for the gateway service.
   */
  get baseUrl(): string {
    const protocol = this.configService.get('GW_USE_HTTPS') === 'true' ? 'https' : 'http';
    const domain = this.configService.get<string>('GW_HOSTNAME', 'localhost');
    const port = this.configService.get<string>('GW_PORT', '80');
    const url = `${protocol}://${domain}:${port}`;
    return url;
  }

  /**
   * Generates a full URL for any frontend path
   */
  getRedirectUrl(path: string, queryParams?: Record<string, string>): string {
    const url = new URL(path, this.baseUrl);
    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }
    return url.toString();
  }
}
