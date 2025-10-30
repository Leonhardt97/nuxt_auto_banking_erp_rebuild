import { db } from '../../plugins/database.server'
import { rule, ruleTag, bankAccount, matchingCriteria, accountingInfo, ruleToTag, ruleToBankAccount } from '../../src/db/schema'
import { eq } from 'drizzle-orm'

export default eventHandler(async (event) => {
  try {
    // Get all rules with their related data
    const rules = await db
      .select({
        id: rule.id,
        ruleType: rule.ruleType,
        active: rule.active,
        lastUsed: rule.lastUsed,
        createdAt: rule.createdAt,
        updatedAt: rule.updatedAt,
      })
      .from(rule)
      .orderBy(rule.createdAt)

    // Return empty array if no rules found
    if (!rules || rules.length === 0) {
      return []
    }

    // For each rule, get its related data
    const rulesWithDetails = await Promise.all(
      rules.map(async (ruleItem) => {
        // Get matching criteria
        const criteria = await db
          .select()
          .from(matchingCriteria)
          .where(eq(matchingCriteria.id, ruleItem.id))
          .limit(1)

        // Get accounting info
        const accounting = await db
          .select()
          .from(accountingInfo)
          .where(eq(accountingInfo.id, ruleItem.id))
          .limit(1)

        // Get tags via bridge table
        const tags = await db
          .select({
            id: ruleTag.id,
            name: ruleTag.name,
            color: ruleTag.color
          })
          .from(ruleTag)
          .innerJoin(ruleToTag, eq(ruleTag.id, ruleToTag.tagId))
          .where(eq(ruleToTag.ruleId, ruleItem.id))

        // Get bank accounts via bridge table
        const bankAccounts = await db
          .select({
            id: bankAccount.id,
            name: bankAccount.name,
            statusAccount: bankAccount.statusAccount
          })
          .from(bankAccount)
          .innerJoin(ruleToBankAccount, eq(bankAccount.id, ruleToBankAccount.bankAccountId))
          .where(eq(ruleToBankAccount.ruleId, ruleItem.id))

        return {
          ...ruleItem,
          matchingCriteria: criteria[0] || null,
          accountingInfo: accounting[0] || null,
          tags: tags || [],
          bankAccounts: bankAccounts || []
        }
      })
    )

    return rulesWithDetails
  } catch (error) {
    console.error('Error fetching detailed rules:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch detailed rules'
    })
  }
})