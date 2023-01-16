import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username String
 *
 * Response: {
 *   displayName String?
 * }
 */
async function handler(req, res) {
  try {
    if (typeof req.headers['username'] !== 'string') {
      res.status(400).json({ error: 'INVALID_USERNAME' })
    } else {
      const profile = await prisma.profile.findUniqueOrThrow({
        where: {
          id: (
            await prisma.user.findUniqueOrThrow({
              where: { username: req.headers['username'] },
            })
          ).id,
        },
      })
      // TODO: Preprocess data by not selecting unused columns
      delete profile.id
      res.status(200).json(profile)
    }
  } catch (error) {
    if (error['code'] === 'P2025') {
      res.status(400).json({ error: 'USER_NOT_FOUND' })
    } else {
      res.status(500).end()
      console.error(error)
    }
  }
  await prisma.$disconnect()
}

export default handler
