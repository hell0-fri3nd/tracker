#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6d7a9736731d576c20ccea75c42d1ecd367d6bb707960116b0ef83d2cab1c9f2/contract';
import endContract from '../../snapshots/6d7a9736731d576c20ccea75c42d1ecd367d6bb707960116b0ef83d2cab1c9f2/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  rawSql,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'ai_assistant' }),
      this.createSchema({ schema: 'finances' }),
      this.createSchema({ schema: 'neon_auth' }),
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'ai_assistant',
        table: 'audit_events',
        columns: [
          col('action', 'character varying(48)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 48 } },
          }),
          col('actor_email', 'character varying(320)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 320 } },
          }),
          col('actor_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('actor_role', 'character varying(32)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 32 } },
          }),
          col('actor_type', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('category', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('changes', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('environment', 'character varying(16)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('geo_city', 'character varying(128)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 128 } },
          }),
          col('geo_country', 'character varying(64)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 64 } },
          }),
          col('http_method', 'character varying(8)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 8 } },
          }),
          col('http_path', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('http_status', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('occurred_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('occurred_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('occurred_time', 'time', { codecRef: { codecId: 'pg/time-string@1' } }),
          col('outcome', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('page_path', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('recorded_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('request_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('service', 'character varying(32)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 32 } },
          }),
          col('session_hash', 'character(64)', {
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 64 } },
          }),
          col('severity', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('source', 'character varying(16)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('source_ip', 'inet', { codecRef: { codecId: 'pg/inet@1' } }),
          col('target_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('target_label', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('target_type', 'character varying(48)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 48 } },
          }),
          col('user_agent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('version', 'character varying(32)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 32 } },
          }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_audit_events' }),
          checkExpression(
            'ck_audit_events_category_2117d6c1',
            sql`category in ('created', 'updated', 'deleted', 'security')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'audit_events',
        columns: [
          col('action', 'character varying(48)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 48 } },
          }),
          col('actor_email', 'character varying(320)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 320 } },
          }),
          col('actor_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('actor_role', 'character varying(32)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 32 } },
          }),
          col('actor_type', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('category', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('changes', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('environment', 'character varying(16)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('geo_city', 'character varying(128)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 128 } },
          }),
          col('geo_country', 'character varying(64)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 64 } },
          }),
          col('http_method', 'character varying(8)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 8 } },
          }),
          col('http_path', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('http_status', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('occurred_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('occurred_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('occurred_time', 'time', { codecRef: { codecId: 'pg/time-string@1' } }),
          col('outcome', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('page_path', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('recorded_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('request_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('service', 'character varying(32)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 32 } },
          }),
          col('session_hash', 'character(64)', {
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 64 } },
          }),
          col('severity', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('source', 'character varying(16)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('source_ip', 'inet', { codecRef: { codecId: 'pg/inet@1' } }),
          col('target_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('target_label', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('target_type', 'character varying(48)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 48 } },
          }),
          col('user_agent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('version', 'character varying(32)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 32 } },
          }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_audit_events' }),
          checkExpression(
            'ck_audit_events_category_2117d6c1',
            sql`category in ('created', 'updated', 'deleted', 'security')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'debts',
        columns: [
          col('amount', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('income_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('total_amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_debts' }),
          checkExpression('ck_debts_amount_2612d8b9', sql`amount > 0`),
          checkExpression('ck_debts_total_amount_78178404', sql`total_amount > 0`),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'expenses',
        columns: [
          col('amount', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('income_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_bill', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_expenses' }),
          checkExpression('ck_expenses_amount_2612d8b9', sql`amount > 0`),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'incomes',
        columns: [
          col('amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('day_of_month', 'int2', { codecRef: { codecId: 'pg/int2@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_on', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('kind', 'text', {
            notNull: true,
            default: lit('sahod'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('received_on', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('wallet_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_incomes' }),
          checkExpression('ck_incomes_amount_2612d8b9', sql`amount > 0`),
          checkExpression('ck_incomes_day_of_month_6e2a837b', sql`day_of_month between 1 and 31`),
          checkExpression(
            'ck_incomes_kind_f3d289e8',
            sql`(kind = 'one_time') = (day_of_month is null)`,
          ),
          checkExpression(
            'incomes_kind_check_fb6e411b',
            sql`"kind" IN ('sahod', 'recurring', 'one_time')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'offering',
        columns: [
          col('amount', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('income_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_offering' }),
          checkExpression('ck_offering_amount_2612d8b9', sql`amount > 0`),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'preferences',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('debts_split', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('expenses_split', 'numeric(12,2)', {
            notNull: true,
            default: lit('50.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('home_layout', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_scolding_on', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('offering_split', 'numeric(12,2)', {
            notNull: true,
            default: lit('10.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('savings_split', 'numeric(12,2)', {
            notNull: true,
            default: lit('20.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('split_mode', 'text', {
            notNull: true,
            default: lit('percent'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('wants_split', 'numeric(12,2)', {
            notNull: true,
            default: lit('20.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_preferences' }),
          checkExpression(
            'ck_preferences_split_9c2f0bd3',
            sql`least(offering_split, savings_split, expenses_split, wants_split, debts_split) >= 0`,
          ),
          checkExpression(
            'ck_preferences_split_percent_984c6e43',
            sql`split_mode <> 'percent' or greatest(offering_split, savings_split, expenses_split, wants_split, debts_split) <= 100`,
          ),
          checkExpression(
            'preferences_split_mode_check_474765fb',
            sql`"split_mode" IN ('percent', 'manual')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'savings',
        columns: [
          col('amount', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('income_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('total_amount', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_savings' }),
          checkExpression('ck_savings_amount_2612d8b9', sql`amount > 0`),
          checkExpression('ck_savings_total_amount_78178404', sql`total_amount > 0`),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'taxes',
        columns: [
          col('amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('income_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_taxes' }),
          checkExpression('ck_taxes_amount_2612d8b9', sql`amount > 0`),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'transactions',
        columns: [
          col('amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('budget', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('budget_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('target_amount', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('type', 'character varying(40)', {
            notNull: true,
            default: lit('Expense'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('wallet_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_transactions' }),
          checkExpression('ck_transactions_amount_35de521b', sql`amount <> 0`),
          checkExpression(
            'ck_transactions_budget_id_9d4dc5d5',
            sql`budget_id is null or budget is not null`,
          ),
          checkExpression('ck_transactions_target_amount_b646d404', sql`target_amount >= 0`),
          checkExpression('ck_transactions_type_a3bb0607', sql`length(btrim(type)) > 0`),
          checkExpression(
            'transactions_budget_check_6d019a8f',
            sql`"budget" IN ('offering', 'savings', 'expenses', 'wants', 'debts')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'wallets',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('icon', 'character varying(40)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_wallets' }),
          checkExpression('wallets_kind_check_e80782d7', sql`"kind" IN ('wallet', 'bank')`),
        ],
      }),
      this.createTable({
        schema: 'finances',
        table: 'wants',
        columns: [
          col('amount', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('description', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('income_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('total_amount', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'pk_wants' }),
          checkExpression('ck_wants_amount_2612d8b9', sql`amount > 0`),
          checkExpression('ck_wants_total_amount_78178404', sql`total_amount > 0`),
        ],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'expenses',
        constraint: 'uq_expenses_income_id_name',
        columns: ['income_id', 'name'],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'incomes',
        constraint: 'uq_incomes_user_id_name_received_on',
        columns: ['user_id', 'name', 'received_on'],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'offering',
        constraint: 'uq_offering_income_id_name',
        columns: ['income_id', 'name'],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'preferences',
        constraint: 'uq_preferences_user_id',
        columns: ['user_id'],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'savings',
        constraint: 'uq_savings_income_id_name',
        columns: ['income_id', 'name'],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'taxes',
        constraint: 'uq_taxes_income_id_name',
        columns: ['income_id', 'name'],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'wallets',
        constraint: 'uq_wallets_user_id_name',
        columns: ['user_id', 'name'],
      }),
      this.addUnique({
        schema: 'finances',
        table: 'wants',
        constraint: 'uq_wants_income_id_name',
        columns: ['income_id', 'name'],
      }),
      rawSql({
        id: 'generated.ai_assistant.audit_events.occurred_date_time',
        label: 'Generate ai_assistant.audit_events occurred_date and occurred_time from occurred_at in UTC',
        operationClass: 'widening',
        target: { id: 'postgres' },
        precheck: [
          {
            description: 'ai_assistant.audit_events exists',
            sql: `SELECT to_regclass('ai_assistant.audit_events') IS NOT NULL AS "result"`,
          },
        ],
        execute: [
          {
            description: 'replace occurred_date and occurred_time with generated columns',
            sql: `ALTER TABLE "ai_assistant"."audit_events"
  DROP COLUMN "occurred_date",
  DROP COLUMN "occurred_time",
  ADD COLUMN "occurred_date" date GENERATED ALWAYS AS ((occurred_at AT TIME ZONE 'UTC')::date) STORED,
  ADD COLUMN "occurred_time" time GENERATED ALWAYS AS ((occurred_at AT TIME ZONE 'UTC')::time) STORED`,
          },
        ],
        postcheck: [
          {
            description: 'occurred_date and occurred_time are generated',
            sql: `SELECT count(*) = 2 AS "result" FROM information_schema.columns WHERE table_schema = 'ai_assistant' AND table_name = 'audit_events' AND column_name IN ('occurred_date', 'occurred_time') AND is_generated = 'ALWAYS'`,
          },
        ],
      }),
      rawSql({
        id: 'generated.finances.audit_events.occurred_date_time',
        label: 'Generate finances.audit_events occurred_date and occurred_time from occurred_at in UTC',
        operationClass: 'widening',
        target: { id: 'postgres' },
        precheck: [
          {
            description: 'finances.audit_events exists',
            sql: `SELECT to_regclass('finances.audit_events') IS NOT NULL AS "result"`,
          },
        ],
        execute: [
          {
            description: 'replace occurred_date and occurred_time with generated columns',
            sql: `ALTER TABLE "finances"."audit_events"
  DROP COLUMN "occurred_date",
  DROP COLUMN "occurred_time",
  ADD COLUMN "occurred_date" date GENERATED ALWAYS AS ((occurred_at AT TIME ZONE 'UTC')::date) STORED,
  ADD COLUMN "occurred_time" time GENERATED ALWAYS AS ((occurred_at AT TIME ZONE 'UTC')::time) STORED`,
          },
        ],
        postcheck: [
          {
            description: 'occurred_date and occurred_time are generated',
            sql: `SELECT count(*) = 2 AS "result" FROM information_schema.columns WHERE table_schema = 'finances' AND table_name = 'audit_events' AND column_name IN ('occurred_date', 'occurred_time') AND is_generated = 'ALWAYS'`,
          },
        ],
      }),
      this.createIndex({
        schema: 'ai_assistant',
        table: 'audit_events',
        index: 'ix_audit_events_action_occurred_at',
        columns: ['action', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'ai_assistant',
        table: 'audit_events',
        index: 'ix_audit_events_actor_id_occurred_at',
        columns: ['actor_id', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'ai_assistant',
        table: 'audit_events',
        index: 'ix_audit_events_occurred_at',
        columns: ['occurred_at'],
      }),
      this.createIndex({
        schema: 'ai_assistant',
        table: 'audit_events',
        index: 'ix_audit_events_occurred_date',
        columns: ['occurred_date'],
      }),
      this.createIndex({
        schema: 'ai_assistant',
        table: 'audit_events',
        index: 'ix_audit_events_request_id',
        columns: ['request_id'],
      }),
      this.createIndex({
        schema: 'ai_assistant',
        table: 'audit_events',
        index: 'ix_audit_events_target_type_target_id_occurred_at',
        columns: ['target_type', 'target_id', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'audit_events',
        index: 'ix_audit_events_action_occurred_at',
        columns: ['action', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'audit_events',
        index: 'ix_audit_events_actor_id_occurred_at',
        columns: ['actor_id', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'audit_events',
        index: 'ix_audit_events_occurred_at',
        columns: ['occurred_at'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'audit_events',
        index: 'ix_audit_events_occurred_date',
        columns: ['occurred_date'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'audit_events',
        index: 'ix_audit_events_request_id',
        columns: ['request_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'audit_events',
        index: 'ix_audit_events_target_type_target_id_occurred_at',
        columns: ['target_type', 'target_id', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'debts',
        index: 'ix_debts_income_id',
        columns: ['income_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'debts',
        index: 'ix_debts_user_id',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'expenses',
        index: 'ix_expenses_user_id',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'incomes',
        index: 'ix_incomes_user_id_received_on',
        columns: ['user_id', 'received_on'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'incomes',
        index: 'ix_incomes_wallet_id',
        columns: ['wallet_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'offering',
        index: 'ix_offering_user_id',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'savings',
        index: 'ix_savings_user_id',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'taxes',
        index: 'ix_taxes_user_id',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'transactions',
        index: 'ix_transactions_budget_budget_id',
        columns: ['budget', 'budget_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'transactions',
        index: 'ix_transactions_user_id_created_at',
        columns: ['user_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'transactions',
        index: 'ix_transactions_wallet_id',
        columns: ['wallet_id'],
      }),
      this.createIndex({
        schema: 'finances',
        table: 'wants',
        index: 'ix_wants_user_id',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'debts',
        foreignKey: {
          name: 'fk_debts_incomes',
          columns: ['income_id'],
          references: { schema: 'finances', table: 'incomes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'debts',
        foreignKey: {
          name: 'fk_debts_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'expenses',
        foreignKey: {
          name: 'fk_expenses_incomes',
          columns: ['income_id'],
          references: { schema: 'finances', table: 'incomes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'expenses',
        foreignKey: {
          name: 'fk_expenses_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'incomes',
        foreignKey: {
          name: 'fk_incomes_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'incomes',
        foreignKey: {
          name: 'fk_incomes_wallets',
          columns: ['wallet_id'],
          references: { schema: 'finances', table: 'wallets', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'offering',
        foreignKey: {
          name: 'fk_offering_incomes',
          columns: ['income_id'],
          references: { schema: 'finances', table: 'incomes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'offering',
        foreignKey: {
          name: 'fk_offering_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'preferences',
        foreignKey: {
          name: 'fk_preferences_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'savings',
        foreignKey: {
          name: 'fk_savings_incomes',
          columns: ['income_id'],
          references: { schema: 'finances', table: 'incomes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'savings',
        foreignKey: {
          name: 'fk_savings_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'taxes',
        foreignKey: {
          name: 'fk_taxes_incomes',
          columns: ['income_id'],
          references: { schema: 'finances', table: 'incomes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'taxes',
        foreignKey: {
          name: 'fk_taxes_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'transactions',
        foreignKey: {
          name: 'fk_transactions_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'transactions',
        foreignKey: {
          name: 'fk_transactions_wallets',
          columns: ['wallet_id'],
          references: { schema: 'finances', table: 'wallets', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'wallets',
        foreignKey: {
          name: 'fk_wallets_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'wants',
        foreignKey: {
          name: 'fk_wants_incomes',
          columns: ['income_id'],
          references: { schema: 'finances', table: 'incomes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'finances',
        table: 'wants',
        foreignKey: {
          name: 'fk_wants_neon_auth_user',
          columns: ['user_id'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
