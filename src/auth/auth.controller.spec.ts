import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Role } from '../users/entities/user.entity';

const mockUser = {
  id: 'uuid-1',
  email: 'test@test.com',
  password: 'hashed_password',
  role: Role.USER,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockAuthService = {
  register: jest.fn(),
  login: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  afterEach(() => jest.clearAllMocks());

  describe('register', () => {
    it('should register a new user', async () => {
      mockAuthService.register.mockResolvedValue(mockUser);

      const result = await controller.register({
        email: 'test@test.com',
        password: 'password123',
      });

      expect(result).toEqual(mockUser);
      expect(mockAuthService.register).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'password123',
      });
    });
  });

  describe('login', () => {
    it('should return access token', async () => {
      mockAuthService.login.mockResolvedValue({ accessToken: 'jwt_token' });

      const result = await controller.login({
        email: 'test@test.com',
        password: 'password123',
      });

      expect(result).toEqual({ accessToken: 'jwt_token' });
    });
  });
});