import {
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { AppLogger, IEntityUser, UserEvents } from '@sgtrusty/common';
import { plainToInstance } from 'class-transformer';
import express from 'express';
import { firstValueFrom } from 'rxjs';
import { AuthUtil } from 'src/auth/gateway-auth.util';
import { AppBroker } from 'src/broker/broker.constants';
import { BrokerGuard } from 'src/broker/broker.guard';

import { UpdateUserDto, UserResponseDto } from './dto/gateway-user.dto';

@UseGuards(BrokerGuard)
@Controller('api/user')
export class GatewayUserController {
  private readonly logger = new AppLogger(GatewayUserController.name);
  constructor(
    @Inject(AppBroker.KAFKA) private readonly brokerService: ClientKafka,
  ) {}

  @Get('profile')
  async getProfile(
    @Headers('x-user-id') userId: string,
    @Res() res: express.Response,
    @Req() req: express.Request,
  ) {
    try {
      const rawUser = await firstValueFrom(
        this.brokerService.send<IEntityUser>(UserEvents.USER_GET, { userId }),
      );

      if (!rawUser) {
        return AuthUtil.invalidateSession(res, req);
      }

      const cleanUser = plainToInstance(UserResponseDto, rawUser, {
        excludeExtraneousValues: true,
      });

      res.status(200).json(cleanUser);
    } catch (err) {
      AuthUtil.invalidateSession(res, req);
      throw this.logger.handleRpcError(UserEvents.USER_GET, err);
    }
  }

  @Put('profile')
  async setProfile(
    @Headers('x-user-id') userId: string,
    @Body() updateData: UpdateUserDto,
    @Res() res: express.Response,
    @Req() req: express.Request,
  ) {
    try {
      const rawUser = await firstValueFrom(
        this.brokerService.send<IEntityUser>(UserEvents.USER_UPDATE, {
          ...updateData,
          googleId: userId,
        }),
      );

      if (!rawUser) {
        return AuthUtil.invalidateSession(res, req);
      }

      const cleanUser = plainToInstance(UserResponseDto, rawUser, {
        excludeExtraneousValues: true,
      });

      return res.status(200).json(cleanUser);
    } catch (err) {
      AuthUtil.invalidateSession(res, req);
      throw this.logger.handleRpcError(UserEvents.USER_UPDATE, err);
    }
  }
}
