import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { User } from './schemas/user.schema';

const mockUser = { _id: 'uid1', email: 'a@b.com', passwordHash: 'hash', refreshTokenHash: null };

const mockModel = {
  findOne: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: mockModel },
      ],
    }).compile();
    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  it('creates a user', async () => {
    mockModel.create.mockResolvedValue(mockUser);
    const result = await service.create('a@b.com', 'hash');
    expect(result.email).toBe('a@b.com');
    expect(mockModel.create).toHaveBeenCalledWith({ email: 'a@b.com', passwordHash: 'hash' });
  });

  it('finds user by email', async () => {
    mockModel.findOne.mockResolvedValue(mockUser);
    const result = await service.findByEmail('a@b.com');
    expect(result.email).toBe('a@b.com');
  });

  it('returns null when email not found', async () => {
    mockModel.findOne.mockResolvedValue(null);
    const result = await service.findByEmail('missing@b.com');
    expect(result).toBeNull();
  });
});
