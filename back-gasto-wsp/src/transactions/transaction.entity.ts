import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Account } from '../accounts/account.entity.js';
import { Category } from '../categories/category.entity.js';
import { TimestampedEntity } from '../database/timestamped.entity.js';
import { User } from '../users/user.entity.js';

export const TRANSACTION_TYPES = ['income', 'expense', 'transfer'] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

@Entity('transactions')
@Index('transactions_user_id_occurred_at_idx', ['userId', 'occurredAt'])
export class Transaction extends TimestampedEntity {
  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'transactions_user_id_foreign',
  })
  user: User;

  @Column({ type: 'enum', enum: TRANSACTION_TYPES })
  type: TransactionType;

  @Column({ type: 'int', unsigned: true })
  amount: number;

  @Column({ name: 'account_id', type: 'int', unsigned: true })
  accountId: number;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'account_id',
    foreignKeyConstraintName: 'transactions_account_id_foreign',
  })
  account: Account;

  @Column({
    name: 'destination_account_id',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  destinationAccountId: number | null;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({
    name: 'destination_account_id',
    foreignKeyConstraintName: 'transactions_destination_account_id_foreign',
  })
  destinationAccount: Account | null;

  @Column({
    name: 'category_id',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  categoryId: number | null;

  @ManyToOne(() => Category, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({
    name: 'category_id',
    foreignKeyConstraintName: 'transactions_category_id_foreign',
  })
  category: Category | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;

  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 })
  occurredAt: Date;
}
