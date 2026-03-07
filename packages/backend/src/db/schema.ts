import { relations } from "drizzle-orm";
import {
  mysqlTable,
  varchar,
  text,
  timestamp,
  boolean,
  int,
  index,
  json,
  unique,
} from "drizzle-orm/mysql-core";

export const user = mysqlTable("user", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { fsp: 3 })
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  isAnonymous: boolean("is_anonymous").default(false),
});

export const session = mysqlTable(
  "session",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    expiresAt: timestamp("expires_at", { fsp: 3 }).notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 })
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = mysqlTable(
  "account",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { fsp: 3 }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { fsp: 3 }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 })
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = mysqlTable(
  "verification",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    identifier: varchar("identifier", { length: 255 }).notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { fsp: 3 }).notNull(),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const passkey = mysqlTable(
  "passkey",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    name: text("name"),
    publicKey: text("public_key").notNull(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    credentialID: varchar("credential_id", { length: 255 }).notNull(),
    counter: int("counter").notNull(),
    deviceType: text("device_type").notNull(),
    backedUp: boolean("backed_up").notNull(),
    transports: text("transports"),
    createdAt: timestamp("created_at", { fsp: 3 }),
    aaguid: text("aaguid"),
  },
  (table) => [
    index("passkey_userId_idx").on(table.userId),
    index("passkey_credentialID_idx").on(table.credentialID),
  ],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  passkeys: many(passkey),
  projects: many(project),
  releases: many(release),
  configs: many(config),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const passkeyRelations = relations(passkey, ({ one }) => ({
  user: one(user, {
    fields: [passkey.userId],
    references: [user.id],
  }),
}));

// ============================================
// PROJECT MANAGEMENT TABLES
// ============================================

export const project = mysqlTable(
  "project",
  {
    id: int("id").primaryKey().autoincrement(),
    uuid: varchar("uuid", { length: 36 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    buildNumber: int("build_number").default(0).notNull(),
    parentId: int("parent_id"),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("project_userId_idx").on(table.userId),
    index("project_parentId_idx").on(table.parentId),
    index("project_uuid_idx").on(table.uuid),
  ]
);

export const buildNumberLog = mysqlTable(
  "build_number_log",
  {
    id: int("id").primaryKey().autoincrement(),
    projectId: int("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    previousBuildNumber: int("previous_build_number").notNull(),
    newBuildNumber: int("new_build_number").notNull(),
    incrementedAt: timestamp("incremented_at", { fsp: 3 }).defaultNow().notNull(),
    clientInfo: text("client_info"),
  },
  (table) => [index("build_number_log_projectId_idx").on(table.projectId)]
);

export const release = mysqlTable(
  "release",
  {
    id: int("id").primaryKey().autoincrement(),
    uuid: varchar("uuid", { length: 36 }).notNull().unique(),
    name: varchar("name", { length: 255 }),
    version: varchar("version", { length: 50 }).notNull(),
    notes: text("notes"),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("release_userId_idx").on(table.userId),
    index("release_uuid_idx").on(table.uuid),
  ]
);

export const releaseProject = mysqlTable(
  "release_project",
  {
    id: int("id").primaryKey().autoincrement(),
    releaseId: int("release_id")
      .notNull()
      .references(() => release.id, { onDelete: "cascade" }),
    projectId: int("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
  },
  (table) => [
    index("release_project_releaseId_idx").on(table.releaseId),
    index("release_project_projectId_idx").on(table.projectId),
    unique("release_project_unique").on(table.releaseId, table.projectId),
  ]
);

export const config = mysqlTable(
  "config",
  {
    id: int("id").primaryKey().autoincrement(),
    uuid: varchar("uuid", { length: 36 }).notNull(),
    tag: varchar("tag", { length: 100 }).notNull(),
    content: json("content").notNull(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { fsp: 3 }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("config_userId_idx").on(table.userId),
    index("config_uuid_idx").on(table.uuid),
    unique("config_uuid_tag_unique").on(table.uuid, table.tag),
  ]
);

// ============================================
// PROJECT MANAGEMENT RELATIONS
// ============================================

export const projectRelations = relations(project, ({ one, many }) => ({
  user: one(user, {
    fields: [project.userId],
    references: [user.id],
  }),
  parent: one(project, {
    fields: [project.parentId],
    references: [project.id],
    relationName: "projectParentChild",
  }),
  children: many(project, {
    relationName: "projectParentChild",
  }),
  buildNumberLogs: many(buildNumberLog),
  releaseProjects: many(releaseProject),
}));

export const buildNumberLogRelations = relations(buildNumberLog, ({ one }) => ({
  project: one(project, {
    fields: [buildNumberLog.projectId],
    references: [project.id],
  }),
}));

export const releaseRelations = relations(release, ({ one, many }) => ({
  user: one(user, {
    fields: [release.userId],
    references: [user.id],
  }),
  releaseProjects: many(releaseProject),
}));

export const releaseProjectRelations = relations(releaseProject, ({ one }) => ({
  release: one(release, {
    fields: [releaseProject.releaseId],
    references: [release.id],
  }),
  project: one(project, {
    fields: [releaseProject.projectId],
    references: [project.id],
  }),
}));

export const configRelations = relations(config, ({ one }) => ({
  user: one(user, {
    fields: [config.userId],
    references: [user.id],
  }),
}));
