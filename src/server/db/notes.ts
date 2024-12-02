// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

import { sql } from "drizzle-orm";
import {
  index,
  int,
  sqliteTableCreator,
  text,
  sqliteTable,
  integer,
} from "drizzle-orm/sqlite-core";
import { format } from "path";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = sqliteTableCreator((name) => `server_${name}`);

export const posts = createTable(
  "post",
  {
    id: int("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
    name: text("name", { length: 256 }),
    createdAt: int("created_at", { mode: "timestamp" })
      .default(sql`(unixepoch())`)
      .notNull(),
    updatedAt: int("updated_at", { mode: "timestamp" }).$onUpdate(
      () => new Date(),
    ),
  },
  (example) => ({
    nameIndex: index("name_idx").on(example.name),
  }),
);

const pages = sqliteTable("page", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  title: text("title", { length: 256 }),
  fileLocation: text("file_location", { length: 256 }),
});

const sections = sqliteTable("section", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  title: text("title", { length: 256 }),
  pageId: integer("page_id", { mode: "number" }),
});

const sectionBlocks = sqliteTable("section_block", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  sectionId: integer("section_id", { mode: "number" }),
  blockType: text("block_type", { length: 256 }),
  content: text("content", { length: 256 }),
  format: text("format", { length: 256 }), // markdown, json
});

const fields = sqliteTable("field", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  name: text("name", { length: 256 }),
  public: integer("public", { mode: "boolean" }),
});

const pageFields = sqliteTable("page_field", {
  pageId: integer("page_id", { mode: "number" }).primaryKey(),
  fieldId: integer("field_id", { mode: "number" }).primaryKey(),
  value: text("value", { length: 256 }), // could also be a number or date
});

const sectionFields = sqliteTable("section_field", {
  sectionId: integer("section_id", { mode: "number" }).primaryKey(),
  fieldId: integer("field_id", { mode: "number" }).primaryKey(),
  value: text("value", { length: 256 }), // could also be a number or date
});
