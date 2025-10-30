import { db } from '../../plugins/database.server'
import { transaction, rule, bankAccount, transactionToBankAccount } from '../../src/db/schema'
import { eq } from 'drizzle-orm'

export default eventHandler(async (event) => {
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 10
  const offset = (page - 1) * limit

  try {
    // Get transactions with their related rule and bank accounts
    const transactions = await db
      .select({
        id: transaction.id,
        bookingDate: transaction.bookingDate,
        data: transaction.data,
        booked: transaction.booked,
        rule: {
          id: rule.id,
          ruleType: rule.ruleType,
          active: rule.active
        }
      })
      .from(transaction)
      .leftJoin(rule, eq(transaction.ruleApplied, rule.id))
      .limit(limit)
      .offset(offset)
      .orderBy(transaction.bookingDate)

    return {
      transactions,
      pagination: {
        page,
        limit,
        hasNext: transactions.length === limit
      }
    }
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch transactions'
    })
  }
})