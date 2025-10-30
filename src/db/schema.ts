import { pgTable, serial, text, integer, decimal, boolean, date, jsonb, pgEnum, customType, primaryKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

const bytea = customType<{ data: Buffer; notNull: false; default: false }>({
  dataType() {
    return "bytea";
  },
});

// ---------- ENUMS ----------
export const runStatusEnum = pgEnum("run_status", ["success", "processing", "error"]);
export const documentTypeEnum = pgEnum("document_type", ["recon", "posting"]);
export const ruleTypeEnum = pgEnum("rule_type", ["default", "exception", "temporary"]);
export const erpEnum = pgEnum("erp_system", ["KMD Opus"]);

// ---------- TABLES ----------
export const bankAccount = pgTable("bank_account", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    statusAccount: text("status_account").notNull(),
});

export const ruleTag = pgTable("rule_tag", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    color: text("color").notNull(),
});

export const rule = pgTable("rule", {
    id: serial("id").primaryKey(),
    ruleType: ruleTypeEnum("rule_type").notNull(),
    active: boolean("active").notNull(),
    lastUsed: date("last_used"),
    createdAt: date("created_at").notNull(),
    updatedAt: date("updated_at"),
});

export const transaction = pgTable("transaction", {
    id: text("id").primaryKey(),
    bookingDate: date("booking_date").notNull(),
    data: jsonb("data").notNull(),
    booked: boolean("booked").notNull(),
    ruleApplied: integer("rule_applied").references(() => rule.id),
});

export const document = pgTable("document", {
    id: text("id").primaryKey(),
    type: documentTypeEnum("type").notNull(),
    content: bytea("content").notNull(),
    filename: text("filename").notNull(),
    mimetype: text("mimetype").notNull(),
    bookingDate: date("booking_date").notNull(),
});

export const run = pgTable("run", {
    bookingDate: date("booking_date").primaryKey(),
    status: runStatusEnum("status").notNull(),
    bankingError: jsonb("banking_error").array(),
    buildError: jsonb("build_error").array(),
    erpError: jsonb("erp_error").array(),
});

export const masterdata = pgTable("masterdata", {
    id: serial("id").primaryKey(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    adminName: text("admin_name"),
    adminEmail: text("admin_email"),
    adminId: text("admin_id"),
    erp: erpEnum("erp"),
    ftp: boolean("ftp").notNull(),
    authStatus: text("auth_status").default("INACTIVE"),
});

export const matchingCriteria = pgTable("matching_criteria", {
    id: integer("id")
        .primaryKey()
        .references(() => rule.id, { onDelete: "cascade" }),
    transactionText: text("transaction_text"),
    counterParty: text("counter_party"),
    transactionType: text("transaction_type"),
    amountMin: decimal("amount_min"),
    amountMax: decimal("amount_max"),
});

export const accountingInfo = pgTable("accounting_info", {
    id: integer("id")
        .primaryKey()
        .references(() => rule.id, { onDelete: "cascade" }),
    accountPrimary: text("account_primary"),
    accountSecondary: text("account_secondary"),
    accountTertiary: text("account_tertiary"),
    postingText: text("posting_text"),
    cpr: boolean("cpr").notNull(),
    cprNumber: text("cpr_number"),
    notifyTo: text("notify_to"),
    note: text("note"),
    attachmentName: text("attachment_name"),
    attachmentMimetype: text("attachment_mimetype"),
    attachmentData: bytea("attachment_data"),
});

export const erpFiles = pgTable("erp_files", {
id: text("id").primaryKey(),
status: text("status").notNull(),
content: bytea("content").notNull(),
filename: text("filename").notNull(),
mimetype: text("mimetype").notNull(),
bookingDate: date("booking_date").notNull(),
});

// ---------- MANY-TO-MANY BRIDGE TABLES ----------
export const ruleToTag = pgTable("rule_to_tag", {
    ruleId: integer("rule_id").references(() => rule.id).notNull(),
    tagId: integer("tag_id").references(() => ruleTag.id).notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.ruleId, table.tagId] })
}));

export const ruleToBankAccount = pgTable("rule_to_bank_account", {
    ruleId: integer("rule_id").references(() => rule.id).notNull(),
    bankAccountId: text("bank_account_id").references(() => bankAccount.id).notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.ruleId, table.bankAccountId] })
}));

export const runToDocument = pgTable("run_to_document", {
    runBookingDate: date("run_booking_date").references(() => run.bookingDate).notNull(),
    documentId: text("document_id").references(() => document.id).notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.runBookingDate, table.documentId] })
}));

export const transactionToDocument = pgTable("transaction_to_document", {
    transactionId: text("transaction_id").references(() => transaction.id).notNull(),
    documentId: text("document_id").references(() => document.id).notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.transactionId, table.documentId] })
}));

export const transactionToBankAccount = pgTable("transaction_to_bank_account", {
    transactionId: text("transaction_id").references(() => transaction.id).notNull(),
    bankAccountId: text("bank_account_id").references(() => bankAccount.id).notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.transactionId, table.bankAccountId] })
}));

// ---------- RELATIONS ----------
export const transactionRelations = relations(transaction, ({ one, many }) => ({
    rule: one(rule, {
        fields: [transaction.ruleApplied],
        references: [rule.id],
    }),
    documents: many(document, {
        relationName: "transaction_to_document"
    }),
    bankAccounts: many(bankAccount, {
        relationName: "transaction_to_bank_account"
    }),
}));

export const runRelations = relations(run, ({ many }) => ({
    transactions: many(transaction),
    documents: many(document, {
        relationName: "run_to_document"
    }),
}));

export const ruleRelations = relations(rule, ({ many }) => ({
    tags: many(ruleTag, {
        relationName: "rule_to_tag"
    }),
    bankAccounts: many(bankAccount, {
        relationName: "rule_to_bank_account"
    }),
}));

export const matchingCriteriaRelations = relations(matchingCriteria, ({ one }) => ({
    rule: one(rule, {
        fields: [matchingCriteria.id],
        references: [rule.id],
    }),
}));

export const accountingInfoRelations = relations(accountingInfo, ({ one }) => ({
    rule: one(rule, {
        fields: [accountingInfo.id],
        references: [rule.id],
    }),
}));

export const ruleTagRelations = relations(ruleTag, ({ many }) => ({
    rules: many(rule, {
        relationName: "rule_to_tag"
    }),
}));

export const bankAccountRelations = relations(bankAccount, ({ many }) => ({
    rules: many(rule, {
        relationName: "rule_to_bank_account"
    }),
    transactions: many(transaction, {
        relationName: "transaction_to_bank_account"
    }),
}));

export const documentRelations = relations(document, ({ many }) => ({
    runs: many(run, {
        relationName: "run_to_document"
    }),
    transactions: many(transaction, {
        relationName: "transaction_to_document"
    }),
}));
