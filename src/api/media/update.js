import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username: String
 *     token: String
 *     media-id: String
 *
 *   Body: {
 *     url String
 *     duration Int
 *     title String?
 *     authors String[]
 *     public Boolean? @default(false)
 *   }
 */
async function handler(req, res) {
  try {
    // TODO: Implement API media update
    res.status(200).end()
    await prisma.$disconnect()
  } catch (error) {
    res.status(500).end()
    await prisma.$disconnect()
    console.error(error)
  }
}

export default handler
