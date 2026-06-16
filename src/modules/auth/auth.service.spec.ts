import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

const mockUsersService = {
  findByEmail: jest.fn(),
  create: jest.fn(),
  updateRefreshToken: jest.fn(),
  findById: jest.fn(),
};
const mockJwtService = { signAsync: jest.fn() };
const mockConfigService = { get: jest.fn().mockReturnValue('secret') };

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('registers a new user and returns tokens', async () => {
    mockUsersService.findByEmail.mockResolvedValue(null);
    mockUsersService.create.mockResolvedValue({ _id: 'uid1', email: 'a@b.com' });
    mockUsersService.updateRefreshToken.mockResolvedValue(undefined);
    mockJwtService.signAsync.mockResolvedValueOnce('access').mockResolvedValueOnce('refresh');

    const result = await service.register({ email: 'a@b.com', password: 'password123' });
    expect(result).toEqual({ accessToken: 'access', refreshToken: 'refresh' });
  });

  it('throws ConflictException if email exists', async () => {
    mockUsersService.findByEmail.mockResolvedValue({ email: 'a@b.com' });
    await expect(service.register({ email: 'a@b.com', password: 'pass' })).rejects.toThrow(ConflictException);
  });

  it('throws UnauthorizedException on wrong password', async () => {
    mockUsersService.findByEmail.mockResolvedValue({ _id: 'uid1', email: 'a@b.com', passwordHash: await bcrypt.hash('correct', 10) });
    mockJwtService.signAsync.mockResolvedValue('token');
    await expect(service.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow(UnauthorizedException);
  });
});
