import { mysqlTable, varchar, text, int, boolean, timestamp, json, mysqlEnum, index, uniqueIndex, bigint } from "drizzle-orm/mysql-core";

const id = () => bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey();
const created = () => timestamp("created_at").defaultNow().notNull();

export const roles = mysqlTable("roles", { id: id(), name: varchar("name", { length: 40 }).notNull().unique() });
export const permissions = mysqlTable("permissions", { id: id(), key: varchar("key", { length: 60 }).notNull().unique() });
export const rolePermissions = mysqlTable("role_permissions", {
  roleId: bigint("role_id", { mode: "number", unsigned: true }).notNull().references(() => roles.id),
  permissionId: bigint("permission_id", { mode: "number", unsigned: true }).notNull().references(() => permissions.id),
}, (t) => ({ rp_uq: uniqueIndex("rp_uq").on(t.roleId, t.permissionId) }));

export const adminUsers = mysqlTable("admin_users", {
  id: id(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  roleId: bigint("role_id", { mode: "number", unsigned: true }).notNull().references(() => roles.id),
  mfaSecretEnc: varchar("mfa_secret_enc", { length: 512 }),
  mfaEnabled: boolean("mfa_enabled").default(false).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: created(),
});

export const sessions = mysqlTable("sessions", {
  id: id(),
  tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull().references(() => adminUsers.id, { onDelete: "cascade" }),
  mfaVerified: boolean("mfa_verified").default(false).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: created(),
}, (t) => ({ sess_exp: index("sess_exp").on(t.expiresAt) }));

export const loginAttempts = mysqlTable("login_attempts", {
  id: id(),
  email: varchar("email", { length: 255 }).notNull(),
  ip: varchar("ip", { length: 64 }).notNull(),
  success: boolean("success").notNull(),
  createdAt: created(),
}, (t) => ({ la_email: index("la_email").on(t.email, t.createdAt), la_ip: index("la_ip").on(t.ip, t.createdAt) }));

export const enquiries = mysqlTable("enquiries", {
  id: id(),
  reference: varchar("reference", { length: 24 }).notNull().unique(),
  kind: mysqlEnum("kind", ["enquiry", "callback"]).default("enquiry").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  service: varchar("service", { length: 80 }),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "in_progress", "replied", "closed", "spam"]).default("new").notNull(),
  adminNotes: text("admin_notes"),
  dedupeHash: varchar("dedupe_hash", { length: 64 }).notNull(),
  ip: varchar("ip", { length: 64 }),
  createdAt: created(),
}, (t) => ({ enq_dedupe: uniqueIndex("enq_dedupe").on(t.dedupeHash), enq_status: index("enq_status").on(t.status, t.createdAt) }));

export const projects = mysqlTable("projects", {
  id: id(), slug: varchar("slug", { length: 80 }).notNull().unique(), title: varchar("title", { length: 160 }).notNull(),
  client: varchar("client", { length: 160 }), summary: text("summary"), body: text("body"), coverMediaId: bigint("cover_media_id", { mode: "number", unsigned: true }),
  videoUrl: varchar("video_url", { length: 500 }), coverPath: varchar("cover_path", { length: 500 }), coverAlt: varchar("cover_alt", { length: 300 }), role: varchar("role", { length: 300 }), tags: varchar("tags", { length: 500 }), published: boolean("published").default(false).notNull(), sortOrder: int("sort_order").default(0).notNull(), createdAt: created(),
});
export const services = mysqlTable("services", {
  id: id(), slug: varchar("slug", { length: 80 }).notNull().unique(), title: varchar("title", { length: 160 }).notNull(), description: text("description"),
  published: boolean("published").default(true).notNull(), sortOrder: int("sort_order").default(0).notNull(),
});
export const contentBlocks = mysqlTable("content_blocks", { id: id(), key: varchar("key", { length: 120 }).notNull().unique(), value: text("value").notNull(), updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull() });
export const media = mysqlTable("media", {
  id: id(), path: varchar("path", { length: 500 }).notNull(), alt: varchar("alt", { length: 300 }).notNull(), mime: varchar("mime", { length: 60 }),
  width: int("width"), height: int("height"), projectId: bigint("project_id", { mode: "number", unsigned: true }).references(() => projects.id, { onDelete: "set null" }), createdAt: created(),
});
export const seoMeta = mysqlTable("seo_meta", { id: id(), path: varchar("path", { length: 200 }).notNull().unique(), title: varchar("title", { length: 70 }), description: varchar("description", { length: 170 }), ogImage: varchar("og_image", { length: 300 }) });
export const settings = mysqlTable("settings", { key: varchar("key", { length: 80 }).primaryKey(), value: text("value").notNull() });

export const notifications = mysqlTable("notifications", {
  id: id(), enquiryId: bigint("enquiry_id", { mode: "number", unsigned: true }).references(() => enquiries.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["client_confirmation", "owner_alert"]).notNull(), status: mysqlEnum("status", ["pending", "sent", "failed"]).default("pending").notNull(),
  createdAt: created(),
}, (t) => ({ notif_once: uniqueIndex("notif_once").on(t.enquiryId, t.type) }));
export const emailLogs = mysqlTable("email_logs", {
  id: id(), notificationId: bigint("notification_id", { mode: "number", unsigned: true }).references(() => notifications.id, { onDelete: "cascade" }),
  toAddress: varchar("to_address", { length: 255 }).notNull(), providerId: varchar("provider_id", { length: 120 }), error: text("error"), createdAt: created(),
});
export const activityLogs = mysqlTable("activity_logs", {
  id: id(), userId: bigint("user_id", { mode: "number", unsigned: true }), action: varchar("action", { length: 80 }).notNull(),
  entity: varchar("entity", { length: 80 }), entityId: varchar("entity_id", { length: 40 }), meta: json("meta"), ip: varchar("ip", { length: 64 }), createdAt: created(),
}, (t) => ({ al_created: index("al_created").on(t.createdAt) }));
