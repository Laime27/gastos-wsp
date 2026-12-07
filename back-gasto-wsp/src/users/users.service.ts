import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { duplicatedKey } from '../database/database-errors.js';
import { insertedId } from '../database/inserted-id.js';
import { User } from './user.entity.js';
import type { CreateUser, UpdateUser } from './users.schemas.js';

const DUPLICATE_MESSAGES: Record<string, string> = {
  users_phone_unique: 'El teléfono ya está registrado',
  users_email_unique: 'El email ya está registrado',
};

export interface UserCredentials {
  userId: number;
  isActive: boolean;
  passwordHash: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async create({ password, ...data }: CreateUser): Promise<User> {
    const passwordHash = await this.passwordHasher.hash(password);
    let id: number;
    try {
      id = insertedId(await this.users.insert({ ...data, passwordHash }));
    } catch (error) {
      throw toConflict(error);
    }
    return this.findOrFail(id);
  }

  findActiveById(id: number): Promise<User | null> {
    return this.users.findOneBy({ id, isActive: true });
  }

  findByPhone(phone: string): Promise<User | null> {
    return this.users.findOneBy({ phone });
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const user = await this.users.findOne({
      where: { email: email.toLowerCase() },
      select: { id: true, isActive: true, passwordHash: true },
    });
    if (!user?.passwordHash) return null;
    return {
      userId: user.id,
      isActive: user.isActive,
      passwordHash: user.passwordHash,
    };
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.users.update({ id }, { passwordHash });
  }

  async findOrFail(id: number): Promise<User> {
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async update(id: number, { password, ...data }: UpdateUser): Promise<User> {
    const changes: Partial<User> = { ...data };
    if (password)
      changes.passwordHash = await this.passwordHasher.hash(password);
    try {
      const result = await this.users.update({ id }, changes);
      if (!result.affected)
        throw new NotFoundException('Usuario no encontrado');
    } catch (error) {
      throw toConflict(error);
    }
    return this.findOrFail(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.users.softDelete({ id });
    if (!result.affected) throw new NotFoundException('Usuario no encontrado');
  }
}

function toConflict(error: unknown): unknown {
  const key = duplicatedKey(error);
  if (!key) return error;
  return new ConflictException(DUPLICATE_MESSAGES[key] ?? 'Registro duplicado');
}
