#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6d7a9736731d576c20ccea75c42d1ecd367d6bb707960116b0ef83d2cab1c9f2/contract';
import startContract from '../../snapshots/6d7a9736731d576c20ccea75c42d1ecd367d6bb707960116b0ef83d2cab1c9f2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/be1fa117bd17b6afce46ae7b126dd303b4b082ae6908b21f0b74a77778f494a9/contract';
import endContract from '../../snapshots/be1fa117bd17b6afce46ae7b126dd303b4b082ae6908b21f0b74a77778f494a9/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'finances',
        table: 'allocations',
        columns: [
          col('amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('budget', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('income_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_allocations' }),
          checkExpression(
            'allocations_budget_check_6d019a8f',
            sql`"budget" IN ('offering', 'savings', 'expenses', 'wants', 'debts')`,
          ),
          checkExpression('ck_allocations_amount_2ce36fec', sql`amount >= 0`),
        ],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'allocations',
        constraint: 'uq_allocations_income_id_budget',
        columns: ['income_id', 'budget'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'allocations',
        index: 'ix_allocations_user_id',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'allocations',
        foreignKey: {
          name: 'fk_allocations_incomes',
          columns: ['income_id'],
          references: { schema: 'finances', table: 'incomes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'allocations',
        foreignKey: {
          name: 'fk_allocations_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
