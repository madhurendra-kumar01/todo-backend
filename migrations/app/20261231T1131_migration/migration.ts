#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/369842a86dd086b712bbbfdcd2eac6249f60c3e274ea43a0d253e4147489ffa5/contract';
import startContract from '../../snapshots/369842a86dd086b712bbbfdcd2eac6249f60c3e274ea43a0d253e4147489ffa5/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/5c1b19278007d107e841b47d8604d1da6c433078b4a9e9ff0976b25d28dc861d/contract';
import endContract from '../../snapshots/5c1b19278007d107e841b47d8604d1da6c433078b4a9e9ff0976b25d28dc861d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Todo',
        column: col('userId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Todo',
        index: 'Todo_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Todo',
        foreignKey: {
          name: 'Todo_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
