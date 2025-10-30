import { pgTable, foreignKey, check, integer, text, numeric, date, serial, boolean, jsonb, primaryKey, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const documentType = pgEnum("document_type", ['recon', 'posting'])
export const erpSystem = pgEnum("erp_system", ['KMD Opus'])
export const ruleType = pgEnum("rule_type", ['default', 'exception', 'temporary'])
export const runStatus = pgEnum("run_status", ['success', 'processing', 'error'])


export const matchingCriteria = pgTable("matching_criteria", {
	id: integer().primaryKey().notNull(),
	transactionText: text("transaction_text"),
	counterParty: text("counter_party"),
	transactionType: text("transaction_type"),
	amountMin: numeric("amount_min"),
	amountMax: numeric("amount_max"),
}, (table) => [
	foreignKey({
			columns: [table.id],
			foreignColumns: [rule.id],
			name: "matching_criteria_id_rule_id_fk"
		}).onDelete("cascade"),
	check("matching_criteria_id_not_null", sql`NOT NULL id`),
]);

export const erpFiles = pgTable("erp_files", {
	id: text().primaryKey().notNull(),
	status: text().notNull(),
	// TODO: failed to parse database type 'bytea'
	content: unknown("content").notNull(),
	filename: text().notNull(),
	mimetype: text().notNull(),
	bookingDate: date("booking_date").notNull(),
}, (table) => [
	check("erp_files_id_not_null", sql`NOT NULL id`),
	check("erp_files_status_not_null", sql`NOT NULL status`),
	check("erp_files_content_not_null", sql`NOT NULL content`),
	check("erp_files_filename_not_null", sql`NOT NULL filename`),
	check("erp_files_mimetype_not_null", sql`NOT NULL mimetype`),
	check("erp_files_booking_date_not_null", sql`NOT NULL booking_date`),
]);

export const masterdata = pgTable("masterdata", {
	id: serial().primaryKey().notNull(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	adminName: text("admin_name"),
	adminEmail: text("admin_email"),
	adminId: text("admin_id"),
	erp: erpSystem(),
	ftp: boolean().notNull(),
	authStatus: text("auth_status").default('INACTIVE'),
}, (table) => [
	check("masterdata_id_not_null", sql`NOT NULL id`),
	check("masterdata_ftp_not_null", sql`NOT NULL ftp`),
]);

export const document = pgTable("document", {
	id: text().primaryKey().notNull(),
	type: documentType().notNull(),
	// TODO: failed to parse database type 'bytea'
	content: unknown("content").notNull(),
	filename: text().notNull(),
	mimetype: text().notNull(),
	bookingDate: date("booking_date").notNull(),
}, (table) => [
	check("document_id_not_null", sql`NOT NULL id`),
	check("document_type_not_null", sql`NOT NULL type`),
	check("document_content_not_null", sql`NOT NULL content`),
	check("document_filename_not_null", sql`NOT NULL filename`),
	check("document_mimetype_not_null", sql`NOT NULL mimetype`),
	check("document_booking_date_not_null", sql`NOT NULL booking_date`),
]);

export const bankAccount = pgTable("bank_account", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	statusAccount: text("status_account").notNull(),
}, (table) => [
	check("bank_account_id_not_null", sql`NOT NULL id`),
	check("bank_account_name_not_null", sql`NOT NULL name`),
	check("bank_account_status_account_not_null", sql`NOT NULL status_account`),
]);

export const rule = pgTable("rule", {
	id: serial().primaryKey().notNull(),
	ruleType: ruleType("rule_type").notNull(),
	active: boolean().notNull(),
	lastUsed: date("last_used"),
	createdAt: date("created_at").notNull(),
	updatedAt: date("updated_at"),
}, (table) => [
	check("rule_id_not_null", sql`NOT NULL id`),
	check("rule_rule_type_not_null", sql`NOT NULL rule_type`),
	check("rule_active_not_null", sql`NOT NULL active`),
	check("rule_created_at_not_null", sql`NOT NULL created_at`),
]);

export const ruleTag = pgTable("rule_tag", {
	id: serial().primaryKey().notNull(),
	name: text().notNull(),
	color: text().notNull(),
}, (table) => [
	check("rule_tag_id_not_null", sql`NOT NULL id`),
	check("rule_tag_name_not_null", sql`NOT NULL name`),
	check("rule_tag_color_not_null", sql`NOT NULL color`),
]);

export const transaction = pgTable("transaction", {
	id: text().primaryKey().notNull(),
	bookingDate: date("booking_date").notNull(),
	data: jsonb().notNull(),
	booked: boolean().notNull(),
	ruleApplied: integer("rule_applied"),
}, (table) => [
	foreignKey({
			columns: [table.ruleApplied],
			foreignColumns: [rule.id],
			name: "transaction_rule_applied_rule_id_fk"
		}),
	check("transaction_id_not_null", sql`NOT NULL id`),
	check("transaction_booking_date_not_null", sql`NOT NULL booking_date`),
	check("transaction_data_not_null", sql`NOT NULL data`),
	check("transaction_booked_not_null", sql`NOT NULL booked`),
]);

export const run = pgTable("run", {
	bookingDate: date("booking_date").primaryKey().notNull(),
	status: runStatus().notNull(),
	bankingError: jsonb("banking_error").array(),
	buildError: jsonb("build_error").array(),
	erpError: jsonb("erp_error").array(),
}, (table) => [
	check("run_booking_date_not_null", sql`NOT NULL booking_date`),
	check("run_status_not_null", sql`NOT NULL status`),
]);

export const accountingInfo = pgTable("accounting_info", {
	id: integer().primaryKey().notNull(),
	accountPrimary: text("account_primary"),
	accountSecondary: text("account_secondary"),
	accountTertiary: text("account_tertiary"),
	postingText: text("posting_text"),
	cpr: boolean().notNull(),
	cprNumber: text("cpr_number"),
	notifyTo: text("notify_to"),
	note: text(),
	attachmentName: text("attachment_name"),
	attachmentMimetype: text("attachment_mimetype"),
	// TODO: failed to parse database type 'bytea'
	attachmentData: unknown("attachment_data"),
}, (table) => [
	foreignKey({
			columns: [table.id],
			foreignColumns: [rule.id],
			name: "accounting_info_id_rule_id_fk"
		}).onDelete("cascade"),
	check("accounting_info_id_not_null", sql`NOT NULL id`),
	check("accounting_info_cpr_not_null", sql`NOT NULL cpr`),
]);

export const ruleToTag = pgTable("rule_to_tag", {
	ruleId: integer("rule_id").notNull(),
	tagId: integer("tag_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.ruleId],
			foreignColumns: [rule.id],
			name: "rule_to_tag_rule_id_rule_id_fk"
		}),
	foreignKey({
			columns: [table.tagId],
			foreignColumns: [ruleTag.id],
			name: "rule_to_tag_tag_id_rule_tag_id_fk"
		}),
	primaryKey({ columns: [table.tagId, table.ruleId], name: "rule_to_tag_rule_id_tag_id_pk"}),
	check("rule_to_tag_rule_id_not_null", sql`NOT NULL rule_id`),
	check("rule_to_tag_tag_id_not_null", sql`NOT NULL tag_id`),
]);

export const ruleToBankAccount = pgTable("rule_to_bank_account", {
	ruleId: integer("rule_id").notNull(),
	bankAccountId: text("bank_account_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.ruleId],
			foreignColumns: [rule.id],
			name: "rule_to_bank_account_rule_id_rule_id_fk"
		}),
	foreignKey({
			columns: [table.bankAccountId],
			foreignColumns: [bankAccount.id],
			name: "rule_to_bank_account_bank_account_id_bank_account_id_fk"
		}),
	primaryKey({ columns: [table.ruleId, table.bankAccountId], name: "rule_to_bank_account_rule_id_bank_account_id_pk"}),
	check("rule_to_bank_account_rule_id_not_null", sql`NOT NULL rule_id`),
	check("rule_to_bank_account_bank_account_id_not_null", sql`NOT NULL bank_account_id`),
]);

export const transactionToBankAccount = pgTable("transaction_to_bank_account", {
	transactionId: text("transaction_id").notNull(),
	bankAccountId: text("bank_account_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.transactionId],
			foreignColumns: [transaction.id],
			name: "transaction_to_bank_account_transaction_id_transaction_id_fk"
		}),
	foreignKey({
			columns: [table.bankAccountId],
			foreignColumns: [bankAccount.id],
			name: "transaction_to_bank_account_bank_account_id_bank_account_id_fk"
		}),
	primaryKey({ columns: [table.transactionId, table.bankAccountId], name: "transaction_to_bank_account_transaction_id_bank_account_id_pk"}),
	check("transaction_to_bank_account_transaction_id_not_null", sql`NOT NULL transaction_id`),
	check("transaction_to_bank_account_bank_account_id_not_null", sql`NOT NULL bank_account_id`),
]);

export const runToDocument = pgTable("run_to_document", {
	runBookingDate: date("run_booking_date").notNull(),
	documentId: text("document_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.runBookingDate],
			foreignColumns: [run.bookingDate],
			name: "run_to_document_run_booking_date_run_booking_date_fk"
		}),
	foreignKey({
			columns: [table.documentId],
			foreignColumns: [document.id],
			name: "run_to_document_document_id_document_id_fk"
		}),
	primaryKey({ columns: [table.runBookingDate, table.documentId], name: "run_to_document_run_booking_date_document_id_pk"}),
	check("run_to_document_run_booking_date_not_null", sql`NOT NULL run_booking_date`),
	check("run_to_document_document_id_not_null", sql`NOT NULL document_id`),
]);

export const transactionToDocument = pgTable("transaction_to_document", {
	transactionId: text("transaction_id").notNull(),
	documentId: text("document_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.transactionId],
			foreignColumns: [transaction.id],
			name: "transaction_to_document_transaction_id_transaction_id_fk"
		}),
	foreignKey({
			columns: [table.documentId],
			foreignColumns: [document.id],
			name: "transaction_to_document_document_id_document_id_fk"
		}),
	primaryKey({ columns: [table.transactionId, table.documentId], name: "transaction_to_document_transaction_id_document_id_pk"}),
	check("transaction_to_document_transaction_id_not_null", sql`NOT NULL transaction_id`),
	check("transaction_to_document_document_id_not_null", sql`NOT NULL document_id`),
]);
