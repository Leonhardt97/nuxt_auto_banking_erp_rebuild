import { db } from '../../plugins/database.server'
import { ruleTag } from '../../src/db/schema'

export default eventHandler(async (event) => {
  try {
    // Get all rule tags
    const tags = await db
      .select({
        id: ruleTag.id,
        name: ruleTag.name,
        color: ruleTag.color
      })
      .from(ruleTag)
      .orderBy(ruleTag.name)

    return tags
  } catch (error) {
    console.error('Error fetching tags:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch tags'
    })
  }
})
