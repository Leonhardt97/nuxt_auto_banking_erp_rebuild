import { relations } from "drizzle-orm/relations";
import { rule, matchingCriteria, transaction, accountingInfo, ruleToTag, ruleTag, ruleToBankAccount, bankAccount, transactionToBankAccount, run, runToDocument, document, transactionToDocument } from "./schema";

export const matchingCriteriaRelations = relations(matchingCriteria, ({one}) => ({
	rule: one(rule, {
		fields: [matchingCriteria.id],
		references: [rule.id]
	}),
}));

export const ruleRelations = relations(rule, ({many}) => ({
	matchingCriteria: many(matchingCriteria),
	transactions: many(transaction),
	accountingInfos: many(accountingInfo),
	ruleToTags: many(ruleToTag),
	ruleToBankAccounts: many(ruleToBankAccount),
}));

export const transactionRelations = relations(transaction, ({one, many}) => ({
	rule: one(rule, {
		fields: [transaction.ruleApplied],
		references: [rule.id]
	}),
	transactionToBankAccounts: many(transactionToBankAccount),
	transactionToDocuments: many(transactionToDocument),
}));

export const accountingInfoRelations = relations(accountingInfo, ({one}) => ({
	rule: one(rule, {
		fields: [accountingInfo.id],
		references: [rule.id]
	}),
}));

export const ruleToTagRelations = relations(ruleToTag, ({one}) => ({
	rule: one(rule, {
		fields: [ruleToTag.ruleId],
		references: [rule.id]
	}),
	ruleTag: one(ruleTag, {
		fields: [ruleToTag.tagId],
		references: [ruleTag.id]
	}),
}));

export const ruleTagRelations = relations(ruleTag, ({many}) => ({
	ruleToTags: many(ruleToTag),
}));

export const ruleToBankAccountRelations = relations(ruleToBankAccount, ({one}) => ({
	rule: one(rule, {
		fields: [ruleToBankAccount.ruleId],
		references: [rule.id]
	}),
	bankAccount: one(bankAccount, {
		fields: [ruleToBankAccount.bankAccountId],
		references: [bankAccount.id]
	}),
}));

export const bankAccountRelations = relations(bankAccount, ({many}) => ({
	ruleToBankAccounts: many(ruleToBankAccount),
	transactionToBankAccounts: many(transactionToBankAccount),
}));

export const transactionToBankAccountRelations = relations(transactionToBankAccount, ({one}) => ({
	transaction: one(transaction, {
		fields: [transactionToBankAccount.transactionId],
		references: [transaction.id]
	}),
	bankAccount: one(bankAccount, {
		fields: [transactionToBankAccount.bankAccountId],
		references: [bankAccount.id]
	}),
}));

export const runToDocumentRelations = relations(runToDocument, ({one}) => ({
	run: one(run, {
		fields: [runToDocument.runBookingDate],
		references: [run.bookingDate]
	}),
	document: one(document, {
		fields: [runToDocument.documentId],
		references: [document.id]
	}),
}));

export const runRelations = relations(run, ({many}) => ({
	runToDocuments: many(runToDocument),
}));

export const documentRelations = relations(document, ({many}) => ({
	runToDocuments: many(runToDocument),
	transactionToDocuments: many(transactionToDocument),
}));

export const transactionToDocumentRelations = relations(transactionToDocument, ({one}) => ({
	transaction: one(transaction, {
		fields: [transactionToDocument.transactionId],
		references: [transaction.id]
	}),
	document: one(document, {
		fields: [transactionToDocument.documentId],
		references: [document.id]
	}),
}));