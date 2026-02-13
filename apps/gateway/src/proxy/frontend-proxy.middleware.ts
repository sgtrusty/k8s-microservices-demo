import { Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NextFunction, Request, Response } from 'express';
import { createProxyMiddleware, RequestHandler } from 'http-proxy-middleware';

@Injectable()
export class FrontendProxyMiddleware implements NestMiddleware {
  private proxy: RequestHandler;

  constructor(private configService: ConfigService) {
    const target = this.configService.get<string>(
      'WEB_APP_URL',
      'http://web-app',
    );
    this.proxy = createProxyMiddleware({
      target,
      changeOrigin: true,
      ws: true,
    });
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const url = req.originalUrl;
    const isApi = url.startsWith('/api');
    const isAuth = url.startsWith('/auth');
    if (isApi || isAuth) {
      return next();
    }

    req.url = url;
    await this.proxy(req, res, next);
  }
}
