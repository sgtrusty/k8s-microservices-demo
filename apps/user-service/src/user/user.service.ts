import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import {
  AppLogger,
  EntityUser,
  getErrorMessage,
  getErrorStack,
  IEntityUser,
} from '@sgtrusty/common';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {
  private readonly logger = new AppLogger(UserService.name);

  constructor(
    @InjectRepository(EntityUser)
    private readonly userRepository: Repository<EntityUser>,
  ) {}

  /**
   * Processes a user from an Auth provider.
   * Updates existing records or creates new ones (Upsert pattern).
   */
  async processAuthUser(authUser: IEntityUser) {
    const { email, googleId, firstName, lastName, avatarUrl } = authUser;

    this.logger.log(`Processing auth user sync for email: ${email}`);
    try {
      let internalUser = await this.userRepository.findOne({
        where: { email },
      });
      if (internalUser) {
        this.logger.debug(
          `Existing user found. Updating profile where needed for: ${email}`,
        );
        internalUser.googleId ??= googleId;
        internalUser.firstName ??= firstName;
        internalUser.lastName ??= lastName;
        internalUser.avatarUrl ??= avatarUrl;
      } else {
        this.logger.log(`Creating new internal user record for: ${email}`);
        internalUser = this.userRepository.create({
          email,
          googleId,
          firstName,
          lastName,
          avatarUrl,
        });
      }
      const savedUser = await this.userRepository.save(internalUser);
      this.logger.log(`Successfully synchronized user: ${savedUser.id}`);
    } catch (err) {
      this.logger.error(
        `Failed to process auth user [${email}]: ${getErrorMessage(err)}`,
        getErrorStack(err),
      );

      throw new RpcException('Failed to synchronize user profile');
    }
  }

  /**
   * Find user by GoogleID for the Profile page
   */
  async findByGoogleId(googleId: string): Promise<IEntityUser | null> {
    try {
      const user = await this.userRepository.findOne({ where: { googleId } });
      return user?.toJSON() ?? null;
    } catch (err) {
      this.logger.error(
        `Error finding user by ID [${googleId}]: ${getErrorMessage(err)}`,
      );
      return null;
    }
  }

  /**
   * Updates user profile based on Google ID
   */
  async updateUser(updateData: Partial<IEntityUser>): Promise<IEntityUser> {
    this.logger.log(`Updating user: ${updateData.googleId}`);

    const nameRegex = /^[a-zA-Z0-9\u00C0-\u017F\s\-'.]+$/;
    const validate = (val: string | undefined, name: string) => {
      if (val === undefined) return;
      const trimmed = val.trim();
      if (trimmed.length < 2 || trimmed.length > 25) {
        throw new RpcException(`${name} must be between 2 and 25 characters`);
      }
      if (!nameRegex.test(trimmed)) {
        throw new RpcException(`${name} contains invalid characters`);
      }
    };

    try {
      validate(updateData.firstName, 'First name');
      validate(updateData.lastName, 'Last name');

      const user = await this.userRepository.findOne({
        where: { googleId: updateData.googleId },
      });

      if (!user) {
        throw new RpcException('User not found');
      }

      if (updateData.firstName) user.firstName = updateData.firstName.trim();
      if (updateData.lastName) user.lastName = updateData.lastName.trim();
      if (updateData.avatarUrl) user.avatarUrl = updateData.avatarUrl;

      const saved = await this.userRepository.save(user);

      this.logger.log(`User ${updateData.googleId} updated successfully`);
      return saved.toJSON();
    } catch (err) {
      if (err instanceof RpcException) throw err;

      this.logger.error(
        `Update failed for [${updateData.googleId}]: ${getErrorMessage(err)}`,
      );
      throw new RpcException('Database update failed');
    }
  }
}
