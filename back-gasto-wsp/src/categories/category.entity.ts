import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { TimestampedEntity } from '../database/timestamped.entity.js';
import { User } from '../users/user.entity.js';

export const CATEGORY_TYPES = ['income', 'expense'] as const;
export type CategoryType = (typeof CATEGORY_TYPES)[number];

@Entity('categories')
@Index('categories_user_id_type_name_idx', ['userId', 'type', 'name'])
export class Category extends TimestampedEntity {
  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'categories_user_id_foreign',
  })
  user: User;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'enum', enum: CATEGORY_TYPES })
  type: CategoryType;
}
