import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type FindOptionsWhere } from 'typeorm';
import { insertedId } from '../database/inserted-id.js';
import { paginate, toSkipTake, type Paginated } from '../common/pagination.js';
import { containsText } from '../common/search.js';
import { Transaction } from '../transactions/transaction.entity.js';
import type {
  CreateCategory,
  ListCategories,
  UpdateCategory,
} from './categories.schemas.js';
import { Category } from './category.entity.js';
import {
  toCategoryResponse,
  type CategoryResponse,
} from './category.response.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
    @InjectRepository(Transaction)
    private readonly transactions: Repository<Transaction>,
  ) {}

  async list(
    userId: number,
    query: ListCategories,
  ): Promise<Paginated<CategoryResponse>> {
    const where: FindOptionsWhere<Category> = { userId };
    if (query.type) where.type = query.type;
    if (query.search) where.name = containsText(query.search);

    const [rows, total] = await this.categories.findAndCount({
      where,
      order: { name: 'ASC', createdAt: 'ASC' },
      ...toSkipTake(query),
    });
    return paginate(rows.map(toCategoryResponse), total, query);
  }

  async findOne(userId: number, id: number): Promise<CategoryResponse> {
    const category = await this.categories.findOneBy({ id, userId });
    if (!category) throw new NotFoundException('Categoría no encontrada');
    return toCategoryResponse(category);
  }

  async create(
    userId: number,
    data: CreateCategory,
  ): Promise<CategoryResponse> {
    const result = await this.categories.insert({ userId, ...data });
    return this.findOne(userId, insertedId(result));
  }

  async update(
    userId: number,
    id: number,
    data: UpdateCategory,
  ): Promise<CategoryResponse> {
    const current = await this.findOne(userId, id);
    if (
      data.type &&
      data.type !== current.type &&
      (await this.isUsed(userId, id))
    ) {
      throw new ConflictException(
        'No se puede cambiar el tipo de una categoría con movimientos',
      );
    }
    const result = await this.categories.update({ id, userId }, data);
    if (!result.affected)
      throw new NotFoundException('Categoría no encontrada');
    return this.findOne(userId, id);
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.categories.softDelete({ id, userId });
    if (!result.affected)
      throw new NotFoundException('Categoría no encontrada');
  }

  private isUsed(userId: number, categoryId: number): Promise<boolean> {
    return this.transactions.existsBy({ userId, categoryId });
  }
}
