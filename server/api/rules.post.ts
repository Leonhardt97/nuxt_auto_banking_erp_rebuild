import { db } from '../../plugins/database.server'
import { rule, matchingCriteria, accountingInfo, ruleToTag, ruleToBankAccount } from '../../src/db/schema'
import { completeRuleSchema } from '../../app/schemas/rules'

export default eventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    // Validate the incoming data against our schema
    const validatedData = completeRuleSchema.parse(body)
    
    // Start a transaction to ensure all data is saved together
    const result = await db.transaction(async (tx) => {
      // 1. Insert the main rule
      const [newRule] = await tx
        .insert(rule)
        .values({
          ruleType: validatedData.basicInfo.ruleType as "default" | "exception" | "temporary",
          active: validatedData.basicInfo.active,
          createdAt: new Date().toISOString().split('T')[0], // Convert to YYYY-MM-DD format
          updatedAt: new Date().toISOString().split('T')[0]
        })
        .returning({ id: rule.id })

      const ruleId = newRule.id

      // 2. Insert matching criteria
      if (validatedData.matchingCriteria) {
        await tx
          .insert(matchingCriteria)
          .values({
            id: ruleId,
            transactionText: validatedData.matchingCriteria.transactionText?.join(',') || null,
            counterParty: validatedData.matchingCriteria.counterParty?.join(',') || null,
            transactionType: validatedData.matchingCriteria.transactionType?.join(',') || null,
            amountMin: validatedData.matchingCriteria.amountMin?.toString() || null,
            amountMax: validatedData.matchingCriteria.amountMax?.toString() || null
          })
      }

      // 3. Insert accounting info
      if (validatedData.accountingInfo) {
        await tx
          .insert(accountingInfo)
          .values({
            id: ruleId,
            accountPrimary: validatedData.accountingInfo.accountPrimary,
            accountSecondary: validatedData.accountingInfo.accountSecondary || null,
            accountTertiary: validatedData.accountingInfo.accountTertiary || null,
            postingText: validatedData.accountingInfo.postingText || null,
            cpr: validatedData.accountingInfo.cpr !== 'none',
            cprNumber: validatedData.accountingInfo.cprNumber || null,
            notifyTo: validatedData.accountingInfo.notifyTo || null,
            note: validatedData.accountingInfo.note || null,
            attachmentName: validatedData.accountingInfo.attachmentName || null,
            attachmentMimetype: validatedData.accountingInfo.attachmentMimetype || null,
            attachmentData: null // Handle file uploads separately
          })
      }

      // 4. Insert tag relationships
      if (validatedData.basicInfo.tags && validatedData.basicInfo.tags.length > 0) {
        const tagInserts = validatedData.basicInfo.tags.map(tagId => ({
          ruleId: ruleId,
          tagId: tagId
        }))
        
        await tx
          .insert(ruleToTag)
          .values(tagInserts)
      }

      // 5. Insert bank account relationships
      if (validatedData.basicInfo.bankAccounts && validatedData.basicInfo.bankAccounts.length > 0) {
        const bankAccountInserts = validatedData.basicInfo.bankAccounts.map(accountId => ({
          ruleId: ruleId,
          bankAccountId: accountId
        }))
        
        await tx
          .insert(ruleToBankAccount)
          .values(bankAccountInserts)
      }

      return { id: ruleId, ...validatedData }
    })

    return result
  } catch (error: any) {
    console.error('Error creating rule:', error)
    
    if (error?.name === 'ZodError') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid data format',
        data: error.errors
      })
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create rule'
    })
  }
})
