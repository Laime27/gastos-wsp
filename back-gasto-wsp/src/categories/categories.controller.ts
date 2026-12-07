import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { idParam } from '../common/schemas.js';
import {
  createCategorySchema,
  listCategoriesSchema,
  updateCategorySchema,
  type CreateCategory,
  type ListCategories,
  type UpdateCategory,
} from './categories.schemas.js';
import { CategoriesService } from './categories.service.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  list(
    @CurrentUser('id') userId: number,
    @Query({ schema: listCategoriesSchema }) query: ListCategories,
  ) {
    return this.categories.list(userId, query);
  }

  @Get(':id')
  findOne(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
  ) {
    return this.categories.findOne(userId, id);
  }

  @Post()
  create(
    @CurrentUser('id') userId: number,
    @Body({ schema: createCategorySchema }) body: CreateCategory,
  ) {
    return this.categories.create(userId, body);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
    @Body({ schema: updateCategorySchema }) body: UpdateCategory,
  ) {
    return this.categories.update(userId, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
  ): Promise<void> {
    await this.categories.remove(userId, id);
  }
}
