import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const inquiries = sqliteTable(
  "inquiries",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    service: text("service").notNull(),
    message: text("message").notNull(),
    handled: integer("handled", { mode: "boolean" }).notNull().default(false),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  table => [
    index("idx_inquiries_created_at").on(table.createdAt),
    index("idx_inquiries_handled_created").on(table.handled, table.createdAt),
  ],
);

export const projects = sqliteTable(
  "projects",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    category: text("category").notNull(),
    description: text("description").notNull(),
    imageUrl: text("image_url"),
    linkUrl: text("link_url"),
    featured: integer("featured", { mode: "boolean" }).notNull().default(true),
    published: integer("published", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  table => [
    index("idx_projects_public_order").on(
      table.published,
      table.sortOrder,
      table.createdAt,
    ),
  ],
);

export const contactRateLimits = sqliteTable("contact_rate_limits", {
  ipHash: text("ip_hash").primaryKey(),
  windowStart: text("window_start").notNull(),
  requestCount: integer("request_count").notNull().default(0),
  lastFingerprint: text("last_fingerprint"),
  lastSubmittedAt: text("last_submitted_at"),
});
