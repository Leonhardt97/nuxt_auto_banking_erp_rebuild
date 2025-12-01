import { z } from 'zod'

/**
 * Rule Schema - matches drizzle rule table
 */
export const ruleSchema = z.object({
  id: z.number().optional(),
  ruleType: z.enum(['default', 'exception', 'temporary']),
  active: z.boolean(),
  lastUsed: z.date().nullable().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().nullable().optional()
})

/**
 * Matching Criteria Schema - matches drizzle matchingCriteria table
 */
export const matchingCriteriaSchema = z.object({
  id: z.number().optional(),
  transactionText: z.array(z.string()).nullable().optional().default([]),
  counterParty: z.array(z.string()).nullable().optional().default([]),
  transactionType: z.array(z.string()).nullable().optional().default([]),
  amountMin: z.number().nullable().optional(),
  amountMax: z.number().nullable().optional()
})

/**
 * Accounting Info Schema - matches drizzle accountingInfo table
 */
export const accountingInfoSchema = z.object({
  id: z.number().optional(),
  accountPrimary: z.string(),
  accountSecondary: z.string().nullable().optional(),
  accountTertiary: z.string().nullable().optional(),
  postingText: z.string().nullable().optional(),
  cpr: z.enum(['dynamic', 'static', 'none']).default('none'),
  cprNumber: z.string().nullable().optional(),
  notifyTo: z.email().nullable().optional(),
  note: z.string().nullable().optional(),
  attachmentName: z.string().nullable().optional(),
  attachmentMimetype: z.string().nullable().optional(),
  attachmentData: z.any().nullable().optional()
})

/**
 * Rule Tag Schema - matches drizzle ruleTag table
 */
export const ruleTagSchema = z.object({
  id: z.number().optional(),
  name: z.string()
    .min(1, 'Tag navn er påkrævet')
    .max(50, 'Tag navn må højst være 50 tegn'),
  color: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Farve skal være i hex format (#RRGGBB)')
})

/**
 * Bank Account Schema - matches drizzle bankAccount table
 */
export const bankAccountSchema = z.object({
  id: z.string()
    .min(1, 'Bankkonto ID er påkrævet'),
  name: z.string()
    .min(1, 'Bankkonto navn er påkrævet')
    .max(100, 'Bankkonto navn må højst være 100 tegn')
})

/**
 * Complete Rule Form Schema - combines all related schemas
 */
export const completeRuleSchema = z.object({
  // Basic rule info
  basicInfo: z.object({
    ruleType: z.enum(['default', 'exception', 'temporary']),
    active: z.boolean(),
    tags: z.array(z.number()).optional(),
    bankAccounts: z.array(z.string()).optional()
  }),

  // Matching criteria (required section)
  matchingCriteria: z.object({
    transactionText: z.array(z.string()).nullable().optional().default([]),
    counterParty: z.array(z.string()).nullable().optional().default([]),
    transactionType: z.array(z.string()).nullable().optional().default([]),
    amountMin: z.number().nullable().optional(),
    amountMax: z.number().nullable().optional()
  }),
  
  // Accounting info (required section)
  accountingInfo: z.object({
    accountPrimary: z.string(),
    accountSecondary: z.string().nullable().optional(),
    accountTertiary: z.string().nullable().optional(),
    postingText: z.string().nullable().optional(),
    cpr: z.enum(['dynamic', 'static', 'none']).default('none'),
    cprNumber: z.string().nullable().optional(),
    notifyTo: z.string().nullable().optional(),
    note: z.string().nullable().optional(),
    attachmentName: z.string().nullable().optional(),
    attachmentMimetype: z.string().nullable().optional(),
    attachmentData: z.any().nullable().optional()
  }),
})

// Type exports for TypeScript
export type Rule = z.infer<typeof ruleSchema>
export type MatchingCriteria = z.infer<typeof matchingCriteriaSchema>
export type AccountingInfo = z.infer<typeof accountingInfoSchema>
export type RuleTag = z.infer<typeof ruleTagSchema>
export type BankAccount = z.infer<typeof bankAccountSchema>
export type CompleteRuleForm = z.infer<typeof completeRuleSchema>