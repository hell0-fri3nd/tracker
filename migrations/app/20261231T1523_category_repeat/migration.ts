#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/85ea163b2f510bb780f04b25974f3231647b4b61a4cc216cb7ad505eb21f987b/contract';
import endContract from '../../snapshots/85ea163b2f510bb780f04b25974f3231647b4b61a4cc216cb7ad505eb21f987b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/be1fa117bd17b6afce46ae7b126dd303b4b082ae6908b21f0b74a77778f494a9/contract';
import startContract from '../../snapshots/be1fa117bd17b6afce46ae7b126dd303b4b082ae6908b21f0b74a77778f494a9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'finances',
        table: 'expenses',
        column: col('is_every_payday', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'finances',
        table: 'offering',
        column: col('is_every_payday', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'finances',
        table: 'savings',
        column: col('is_every_payday', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'finances',
        table: 'wants',
        column: col('is_every_payday', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
