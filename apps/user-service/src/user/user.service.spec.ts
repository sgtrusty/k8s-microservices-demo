import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppLogger, EntityUser, IEntityUser } from '@sgtrusty/common';

import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  const findOneMock = jest.fn();
  const saveMock = jest.fn();
  const createMock = jest.fn();

  const mockAuthUser: IEntityUser = {
    email: 'test@sgtrusty.com',
    googleId: 'google-123',
    firstName: 'Test',
    lastName: 'User',
    avatarUrl: 'http://photo.com',
  };

  beforeAll(() => {
    // Silence logger to keep test output clean of intentional errors
    jest.spyOn(AppLogger.prototype, 'error').mockImplementation(() => {});
    jest.spyOn(AppLogger.prototype, 'log').mockImplementation(() => {});
    jest.spyOn(AppLogger.prototype, 'debug').mockImplementation(() => {});
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(EntityUser),
          useValue: {
            findOne: findOneMock,
            save: saveMock,
            create: createMock,
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  describe('processAuthUser', () => {
    it('should update an existing user if email is found', async () => {
      const existingUser = {
        email: mockAuthUser.email,
        toJSON: jest.fn(),
      } as unknown as EntityUser;

      findOneMock.mockResolvedValue(existingUser);
      saveMock.mockResolvedValue({ ...existingUser, id: 'uuid-123' });

      await service.processAuthUser(mockAuthUser);

      expect(findOneMock).toHaveBeenCalledWith({
        where: { email: mockAuthUser.email },
      });
      expect(saveMock).toHaveBeenCalled();
    });

    it('should create a new user if email is not found', async () => {
      findOneMock.mockResolvedValue(null);
      createMock.mockReturnValue(mockAuthUser as EntityUser);
      saveMock.mockResolvedValue({ ...mockAuthUser, id: 'uuid-456' });

      await service.processAuthUser(mockAuthUser);

      expect(createMock).toHaveBeenCalledWith(mockAuthUser);
      expect(saveMock).toHaveBeenCalled();
    });

    it('should throw RpcException when database fails', async () => {
      findOneMock.mockRejectedValue(new Error('DB Failure'));
      await expect(service.processAuthUser(mockAuthUser)).rejects.toThrow(
        RpcException,
      );
    });
  });

  describe('findByGoogleId', () => {
    it('should return toJSON result if user exists', async () => {
      const mockData = { email: 'test@sgtrusty.com' };
      const userWithToJSON = {
        ...mockData,
        toJSON: jest.fn().mockReturnValue(mockData),
      } as unknown as EntityUser;

      findOneMock.mockResolvedValue(userWithToJSON);
      const result = await service.findByGoogleId('google-123');
      expect(result).toEqual(mockData);
    });

    it('should return null if user does not exist', async () => {
      findOneMock.mockResolvedValue(null);
      const result = await service.findByGoogleId('google-123');
      expect(result).toBeNull();
    });

    it('should return null on catch block', async () => {
      findOneMock.mockRejectedValue(new Error('Find Failed'));
      const result = await service.findByGoogleId('google-123');
      expect(result).toBeNull();
    });
  });

  describe('updateUser', () => {
    const updateData: Partial<IEntityUser> = {
      googleId: 'google-123',
      firstName: 'Updated',
      lastName: 'Name',
      avatarUrl: 'http://new-avatar.com',
    };

    it('should update user successfully', async () => {
      const existingUser = {
        ...updateData,
        toJSON: jest.fn().mockReturnValue(updateData),
      } as unknown as EntityUser;

      findOneMock.mockResolvedValue(existingUser);
      saveMock.mockResolvedValue(existingUser);

      const result = await service.updateUser(updateData);
      expect(result).toEqual(updateData);
      expect(saveMock).toHaveBeenCalled();
    });

    it('should throw RpcException if name validation fails', async () => {
      await expect(
        service.updateUser({ ...updateData, firstName: 'A' }),
      ).rejects.toThrow(RpcException);
      await expect(
        service.updateUser({ ...updateData, firstName: 'Invalid-Char-123!' }),
      ).rejects.toThrow(RpcException);
    });

    it('should throw error if user not found', async () => {
      findOneMock.mockResolvedValue(null);
      await expect(service.updateUser(updateData)).rejects.toThrow(
        'User not found',
      );
    });

    it('should throw RpcException on save failure', async () => {
      findOneMock.mockResolvedValue({ googleId: '123' } as EntityUser);
      saveMock.mockRejectedValue(new Error('Save Failed'));
      await expect(service.updateUser(updateData)).rejects.toThrow(
        'Database update failed',
      );
    });
  });
});
