/* istanbul ignore file */
/** we ignore it for now since there is not enough logic to test */

import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { type IEntityUser, UserEvents } from '@sgtrusty/common';

import { UserService } from './user.service';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern(UserEvents.USER_VALIDATE)
  async handleAuthUserValidation(@Payload() data: IEntityUser) {
    await this.userService.processAuthUser(data);
  }

  @MessagePattern(UserEvents.USER_GET)
  async handleUserGet(@Payload() data: { userId: string }) {
    return this.userService.findByGoogleId(data.userId);
  }

  @MessagePattern(UserEvents.USER_UPDATE)
  async handleUserUpdate(@Payload() data: Partial<IEntityUser>) {
    return this.userService.updateUser(data);
  }
}
