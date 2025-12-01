import { db } from '../../plugins/database.server'
import { bankAccount } from '../../src/db/schema'

export default eventHandler(async (event) => {
  try {
    // Get all bank accounts
    const accounts = await db
      .select({
        id: bankAccount.id,
        name: bankAccount.name,
        statusAccount: bankAccount.statusAccount
      })
      .from(bankAccount)
      .orderBy(bankAccount.name)

    return accounts
  } catch (error) {
    console.error('Error fetching bank accounts:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch bank accounts'
    })
  }
})
