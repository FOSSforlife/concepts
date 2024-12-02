// collection json store

import {
  index,
  int,
  sqliteTableCreator,
  text,
  sqliteTable,
  integer,
} from 'drizzle-orm/sqlite-core';

const collections = sqliteTable('collection', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  name: text('name', { length: 256 }),
  config: text('config', { length: 256 }),
  dateUpdated: integer('date_updated', { mode: 'timestamp' }),
  data: text('data', { length: 256 }),
});
