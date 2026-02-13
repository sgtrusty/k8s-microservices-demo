/* istanbul ignore file */
/** we ignore it for now since there is not enough logic to test */

import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthEvents } from '@sgtrusty/common';

import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern(AuthEvents.VALIDATE_GOOGLE)
  async handleGoogleValidation(@Payload() data: { code: string }) {
    return this.authService.processGoogleLogin(data.code);
  }
}
