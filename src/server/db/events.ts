// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

import {
  sqliteTableCreator,
  text,
  sqliteTable,
  integer,
} from 'drizzle-orm/sqlite-core';

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = sqliteTableCreator((name) => `server_${name}`);

const events = sqliteTable('events', {
  id: integer(),
  action: text(),
  resource: integer(), // page:section, page:field
  date: date({ mode: 'timestamp_ms' }),
  oldContent: text(),
  newContent: text(),
});
