#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/55dc68313a4ac95a447f6e754b42baf452548b415ebcee1333c627380da9ef9e/contract';
import endContract from '../../snapshots/55dc68313a4ac95a447f6e754b42baf452548b415ebcee1333c627380da9ef9e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/85ea163b2f510bb780f04b25974f3231647b4b61a4cc216cb7ad505eb21f987b/contract';
import startContract from '../../snapshots/85ea163b2f510bb780f04b25974f3231647b4b61a4cc216cb7ad505eb21f987b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';

const db = postgres({ contract: contractFromJson<End>(endContract) });

// Each budget item takes the wallet of its latest log, read from transactions.wallet_id
// before that column is dropped below. Raw SQL by the owner's choice (2027-01-01): the SQL
// builder cannot set a column from a subquery yet (prisma/orm#30489). The check still uses
// the builder, so the migration fails and changes nothing if an item is left without one.
const fillFromLatestLog = {
  debts: () =>
    db.raw.sql`UPDATE finances.debts i SET wallet_id = (SELECT x.wallet_id FROM finances.transactions x WHERE x.budget = 'debts' AND x.budget_id = i.id AND x.wallet_id IS NOT NULL ORDER BY x.created_at DESC LIMIT 1) WHERE i.wallet_id IS NULL`
      .affectedCount()
      .build(),
  expenses: () =>
    db.raw.sql`UPDATE finances.expenses i SET wallet_id = (SELECT x.wallet_id FROM finances.transactions x WHERE x.budget = 'expenses' AND x.budget_id = i.id AND x.wallet_id IS NOT NULL ORDER BY x.created_at DESC LIMIT 1) WHERE i.wallet_id IS NULL`
      .affectedCount()
      .build(),
  offering: () =>
    db.raw.sql`UPDATE finances.offering i SET wallet_id = (SELECT x.wallet_id FROM finances.transactions x WHERE x.budget = 'offering' AND x.budget_id = i.id AND x.wallet_id IS NOT NULL ORDER BY x.created_at DESC LIMIT 1) WHERE i.wallet_id IS NULL`
      .affectedCount()
      .build(),
  savings: () =>
    db.raw.sql`UPDATE finances.savings i SET wallet_id = (SELECT x.wallet_id FROM finances.transactions x WHERE x.budget = 'savings' AND x.budget_id = i.id AND x.wallet_id IS NOT NULL ORDER BY x.created_at DESC LIMIT 1) WHERE i.wallet_id IS NULL`
      .affectedCount()
      .build(),
  wants: () =>
    db.raw.sql`UPDATE finances.wants i SET wallet_id = (SELECT x.wallet_id FROM finances.transactions x WHERE x.budget = 'wants' AND x.budget_id = i.id AND x.wallet_id IS NOT NULL ORDER BY x.created_at DESC LIMIT 1) WHERE i.wallet_id IS NULL`
      .affectedCount()
      .build(),
};

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'finances',
        table: 'debts',
        column: col('wallet_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.dataTransform(this.endContract, 'backfill-debts-wallet_id', {
        backfillsColumn: { schema: 'finances', table: 'debts', column: 'wallet_id' },
        check: () =>
          db.sql.finances.debts.select('id').where((f, fns) => fns.eq(f.wallet_id, null)).limit(1),
        run: fillFromLatestLog.debts,
      }),
      this.setNotNull({ schema: 'finances', table: 'debts', column: 'wallet_id' }),
      this.addColumn({
        schema: 'finances',
        table: 'expenses',
        column: col('wallet_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.dataTransform(this.endContract, 'backfill-expenses-wallet_id', {
        backfillsColumn: { schema: 'finances', table: 'expenses', column: 'wallet_id' },
        check: () =>
          db.sql.finances.expenses.select('id').where((f, fns) => fns.eq(f.wallet_id, null)).limit(1),
        run: fillFromLatestLog.expenses,
      }),
      this.setNotNull({ schema: 'finances', table: 'expenses', column: 'wallet_id' }),
      this.addColumn({
        schema: 'finances',
        table: 'offering',
        column: col('wallet_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.dataTransform(this.endContract, 'backfill-offering-wallet_id', {
        backfillsColumn: { schema: 'finances', table: 'offering', column: 'wallet_id' },
        check: () =>
          db.sql.finances.offering.select('id').where((f, fns) => fns.eq(f.wallet_id, null)).limit(1),
        run: fillFromLatestLog.offering,
      }),
      this.setNotNull({ schema: 'finances', table: 'offering', column: 'wallet_id' }),
      this.addColumn({
        schema: 'finances',
        table: 'savings',
        column: col('wallet_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.dataTransform(this.endContract, 'backfill-savings-wallet_id', {
        backfillsColumn: { schema: 'finances', table: 'savings', column: 'wallet_id' },
        check: () =>
          db.sql.finances.savings.select('id').where((f, fns) => fns.eq(f.wallet_id, null)).limit(1),
        run: fillFromLatestLog.savings,
      }),
      this.setNotNull({ schema: 'finances', table: 'savings', column: 'wallet_id' }),
      this.addColumn({
        schema: 'finances',
        table: 'wants',
        column: col('wallet_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.dataTransform(this.endContract, 'backfill-wants-wallet_id', {
        backfillsColumn: { schema: 'finances', table: 'wants', column: 'wallet_id' },
        check: () =>
          db.sql.finances.wants.select('id').where((f, fns) => fns.eq(f.wallet_id, null)).limit(1),
        run: fillFromLatestLog.wants,
      }),
      this.setNotNull({ schema: 'finances', table: 'wants', column: 'wallet_id' }),
      this.createIndex({
        schema: 'finances',
        table: 'debts',
        index: 'ix_debts_wallet_id',
        columns: ['wallet_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'expenses',
        index: 'ix_expenses_wallet_id',
        columns: ['wallet_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'offering',
        index: 'ix_offering_wallet_id',
        columns: ['wallet_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'savings',
        index: 'ix_savings_wallet_id',
        columns: ['wallet_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'wants',
        index: 'ix_wants_wallet_id',
        columns: ['wallet_id'],
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'debts',
        foreignKey: {
          name: 'fk_debts_wallets',
          columns: ['wallet_id'],
          references: { schema: 'finances', table: 'wallets', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'expenses',
        foreignKey: {
          name: 'fk_expenses_wallets',
          columns: ['wallet_id'],
          references: { schema: 'finances', table: 'wallets', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'offering',
        foreignKey: {
          name: 'fk_offering_wallets',
          columns: ['wallet_id'],
          references: { schema: 'finances', table: 'wallets', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'savings',
        foreignKey: {
          name: 'fk_savings_wallets',
          columns: ['wallet_id'],
          references: { schema: 'finances', table: 'wallets', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'wants',
        foreignKey: {
          name: 'fk_wants_wallets',
          columns: ['wallet_id'],
          references: { schema: 'finances', table: 'wallets', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      // Dropped last: the backfills above read it.
      this.dropConstraint({
        schema: 'finances',
        table: 'transactions',
        constraint: 'fk_transactions_wallets',
        kind: 'foreignKey',
      }),
      this.dropIndex({
        schema: 'finances',
        table: 'transactions',
        index: 'ix_transactions_wallet_id',
      }),
      this.dropColumn({ schema: 'finances', table: 'transactions', column: 'wallet_id' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
