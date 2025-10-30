-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TYPE "public"."document_type" AS ENUM('recon', 'posting');--> statement-breakpoint
CREATE TYPE "public"."erp_system" AS ENUM('KMD Opus');--> statement-breakpoint
CREATE TYPE "public"."rule_type" AS ENUM('default', 'exception', 'temporary');--> statement-breakpoint
CREATE TYPE "public"."run_status" AS ENUM('success', 'processing', 'error');--> statement-breakpoint
CREATE TABLE "matching_criteria" (
	"id" integer PRIMARY KEY NOT NULL,
	"transaction_text" text,
	"counter_party" text,
	"transaction_type" text,
	"amount_min" numeric,
	"amount_max" numeric,
	CONSTRAINT "matching_criteria_id_not_null" CHECK (NOT NULL id)
);
--> statement-breakpoint
CREATE TABLE "erp_files" (
	"id" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"content" "bytea" NOT NULL,
	"filename" text NOT NULL,
	"mimetype" text NOT NULL,
	"booking_date" date NOT NULL,
	CONSTRAINT "erp_files_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "erp_files_status_not_null" CHECK (NOT NULL status),
	CONSTRAINT "erp_files_content_not_null" CHECK (NOT NULL content),
	CONSTRAINT "erp_files_filename_not_null" CHECK (NOT NULL filename),
	CONSTRAINT "erp_files_mimetype_not_null" CHECK (NOT NULL mimetype),
	CONSTRAINT "erp_files_booking_date_not_null" CHECK (NOT NULL booking_date)
);
--> statement-breakpoint
CREATE TABLE "masterdata" (
	"id" serial PRIMARY KEY NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"admin_name" text,
	"admin_email" text,
	"admin_id" text,
	"erp" "erp_system",
	"ftp" boolean NOT NULL,
	"auth_status" text DEFAULT 'INACTIVE',
	CONSTRAINT "masterdata_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "masterdata_ftp_not_null" CHECK (NOT NULL ftp)
);
--> statement-breakpoint
CREATE TABLE "document" (
	"id" text PRIMARY KEY NOT NULL,
	"type" "document_type" NOT NULL,
	"content" "bytea" NOT NULL,
	"filename" text NOT NULL,
	"mimetype" text NOT NULL,
	"booking_date" date NOT NULL,
	CONSTRAINT "document_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "document_type_not_null" CHECK (NOT NULL type),
	CONSTRAINT "document_content_not_null" CHECK (NOT NULL content),
	CONSTRAINT "document_filename_not_null" CHECK (NOT NULL filename),
	CONSTRAINT "document_mimetype_not_null" CHECK (NOT NULL mimetype),
	CONSTRAINT "document_booking_date_not_null" CHECK (NOT NULL booking_date)
);
--> statement-breakpoint
CREATE TABLE "bank_account" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"status_account" text NOT NULL,
	CONSTRAINT "bank_account_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "bank_account_name_not_null" CHECK (NOT NULL name),
	CONSTRAINT "bank_account_status_account_not_null" CHECK (NOT NULL status_account)
);
--> statement-breakpoint
CREATE TABLE "rule" (
	"id" serial PRIMARY KEY NOT NULL,
	"rule_type" "rule_type" NOT NULL,
	"active" boolean NOT NULL,
	"last_used" date,
	"created_at" date NOT NULL,
	"updated_at" date,
	CONSTRAINT "rule_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "rule_rule_type_not_null" CHECK (NOT NULL rule_type),
	CONSTRAINT "rule_active_not_null" CHECK (NOT NULL active),
	CONSTRAINT "rule_created_at_not_null" CHECK (NOT NULL created_at)
);
--> statement-breakpoint
CREATE TABLE "rule_tag" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	CONSTRAINT "rule_tag_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "rule_tag_name_not_null" CHECK (NOT NULL name),
	CONSTRAINT "rule_tag_color_not_null" CHECK (NOT NULL color)
);
--> statement-breakpoint
CREATE TABLE "transaction" (
	"id" text PRIMARY KEY NOT NULL,
	"booking_date" date NOT NULL,
	"data" jsonb NOT NULL,
	"booked" boolean NOT NULL,
	"rule_applied" integer,
	CONSTRAINT "transaction_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "transaction_booking_date_not_null" CHECK (NOT NULL booking_date),
	CONSTRAINT "transaction_data_not_null" CHECK (NOT NULL data),
	CONSTRAINT "transaction_booked_not_null" CHECK (NOT NULL booked)
);
--> statement-breakpoint
CREATE TABLE "run" (
	"booking_date" date PRIMARY KEY NOT NULL,
	"status" "run_status" NOT NULL,
	"banking_error" jsonb[],
	"build_error" jsonb[],
	"erp_error" jsonb[],
	CONSTRAINT "run_booking_date_not_null" CHECK (NOT NULL booking_date),
	CONSTRAINT "run_status_not_null" CHECK (NOT NULL status)
);
--> statement-breakpoint
CREATE TABLE "accounting_info" (
	"id" integer PRIMARY KEY NOT NULL,
	"account_primary" text,
	"account_secondary" text,
	"account_tertiary" text,
	"posting_text" text,
	"cpr" boolean NOT NULL,
	"cpr_number" text,
	"notify_to" text,
	"note" text,
	"attachment_name" text,
	"attachment_mimetype" text,
	"attachment_data" "bytea",
	CONSTRAINT "accounting_info_id_not_null" CHECK (NOT NULL id),
	CONSTRAINT "accounting_info_cpr_not_null" CHECK (NOT NULL cpr)
);
--> statement-breakpoint
CREATE TABLE "rule_to_tag" (
	"rule_id" integer NOT NULL,
	"tag_id" integer NOT NULL,
	CONSTRAINT "rule_to_tag_rule_id_tag_id_pk" PRIMARY KEY("tag_id","rule_id"),
	CONSTRAINT "rule_to_tag_rule_id_not_null" CHECK (NOT NULL rule_id),
	CONSTRAINT "rule_to_tag_tag_id_not_null" CHECK (NOT NULL tag_id)
);
--> statement-breakpoint
CREATE TABLE "rule_to_bank_account" (
	"rule_id" integer NOT NULL,
	"bank_account_id" text NOT NULL,
	CONSTRAINT "rule_to_bank_account_rule_id_bank_account_id_pk" PRIMARY KEY("rule_id","bank_account_id"),
	CONSTRAINT "rule_to_bank_account_rule_id_not_null" CHECK (NOT NULL rule_id),
	CONSTRAINT "rule_to_bank_account_bank_account_id_not_null" CHECK (NOT NULL bank_account_id)
);
--> statement-breakpoint
CREATE TABLE "transaction_to_bank_account" (
	"transaction_id" text NOT NULL,
	"bank_account_id" text NOT NULL,
	CONSTRAINT "transaction_to_bank_account_transaction_id_bank_account_id_pk" PRIMARY KEY("transaction_id","bank_account_id"),
	CONSTRAINT "transaction_to_bank_account_transaction_id_not_null" CHECK (NOT NULL transaction_id),
	CONSTRAINT "transaction_to_bank_account_bank_account_id_not_null" CHECK (NOT NULL bank_account_id)
);
--> statement-breakpoint
CREATE TABLE "run_to_document" (
	"run_booking_date" date NOT NULL,
	"document_id" text NOT NULL,
	CONSTRAINT "run_to_document_run_booking_date_document_id_pk" PRIMARY KEY("run_booking_date","document_id"),
	CONSTRAINT "run_to_document_run_booking_date_not_null" CHECK (NOT NULL run_booking_date),
	CONSTRAINT "run_to_document_document_id_not_null" CHECK (NOT NULL document_id)
);
--> statement-breakpoint
CREATE TABLE "transaction_to_document" (
	"transaction_id" text NOT NULL,
	"document_id" text NOT NULL,
	CONSTRAINT "transaction_to_document_transaction_id_document_id_pk" PRIMARY KEY("transaction_id","document_id"),
	CONSTRAINT "transaction_to_document_transaction_id_not_null" CHECK (NOT NULL transaction_id),
	CONSTRAINT "transaction_to_document_document_id_not_null" CHECK (NOT NULL document_id)
);
--> statement-breakpoint
ALTER TABLE "matching_criteria" ADD CONSTRAINT "matching_criteria_id_rule_id_fk" FOREIGN KEY ("id") REFERENCES "public"."rule"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction" ADD CONSTRAINT "transaction_rule_applied_rule_id_fk" FOREIGN KEY ("rule_applied") REFERENCES "public"."rule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_info" ADD CONSTRAINT "accounting_info_id_rule_id_fk" FOREIGN KEY ("id") REFERENCES "public"."rule"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_to_tag" ADD CONSTRAINT "rule_to_tag_rule_id_rule_id_fk" FOREIGN KEY ("rule_id") REFERENCES "public"."rule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_to_tag" ADD CONSTRAINT "rule_to_tag_tag_id_rule_tag_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."rule_tag"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_to_bank_account" ADD CONSTRAINT "rule_to_bank_account_rule_id_rule_id_fk" FOREIGN KEY ("rule_id") REFERENCES "public"."rule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_to_bank_account" ADD CONSTRAINT "rule_to_bank_account_bank_account_id_bank_account_id_fk" FOREIGN KEY ("bank_account_id") REFERENCES "public"."bank_account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_to_bank_account" ADD CONSTRAINT "transaction_to_bank_account_transaction_id_transaction_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."transaction"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_to_bank_account" ADD CONSTRAINT "transaction_to_bank_account_bank_account_id_bank_account_id_fk" FOREIGN KEY ("bank_account_id") REFERENCES "public"."bank_account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "run_to_document" ADD CONSTRAINT "run_to_document_run_booking_date_run_booking_date_fk" FOREIGN KEY ("run_booking_date") REFERENCES "public"."run"("booking_date") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "run_to_document" ADD CONSTRAINT "run_to_document_document_id_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."document"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_to_document" ADD CONSTRAINT "transaction_to_document_transaction_id_transaction_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."transaction"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_to_document" ADD CONSTRAINT "transaction_to_document_document_id_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."document"("id") ON DELETE no action ON UPDATE no action;
*/