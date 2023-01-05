import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username String
 *     token String
 *
 * Response: {
 *   id String
 * }
 */
async function handler(req, res) {
  try {
    // TODO: Implement API /playlist/create
    // with user auth, then create a playlist in the database, respond with the playlist id
    // remember to only connect owners to the user, this is not the place to add media or connect to a schedule or something
    res.status(200).end()
  } catch (error) {
    res.status(500).end()
    console.error(error)
  }
  await prisma.$disconnect()
}

export default handler
