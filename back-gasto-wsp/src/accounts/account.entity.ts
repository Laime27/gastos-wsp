import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { TimestampedEntity } from '../database/timestamped.entity.js';
import { User } from '../users/user.entity.js';

export const ACCOUNT_TYPES = ['wallet', 'bank', 'cash'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

@Entity('accounts')
@Index('accounts_user_id_name_idx', ['userId', 'name'])
export class Account extends TimestampedEntity {
  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'accounts_user_id_foreign',
  })
  user: User;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'enum', enum: ACCOUNT_TYPES })
  type: AccountType;

  @Column({ name: 'initial_balance', type: 'int', default: 0 })
  initialBalance: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
