import { db } from '../../plugins/database.server'
import { rule, ruleTag, bankAccount } from '../../src/db/schema'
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

    return rules
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch rules'
    })
  }
})