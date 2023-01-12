import { PrismaClient } from '@prisma/client'
import verifyToken from './_verify-token.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username String
 *     token String
 */
async function handler(req, res) {
  try {
    if (await verifyToken(prisma, req, res)) {
      const sessionId = Array.from(
        (
          await prisma.user.findUnique({
            where: { username: req.headers['username'] },
            include: { sessions: true },
          })
        ).sessions,
      ).filter((x) => x.token === req.headers['token'])[0].id

      await prisma.session.delete({ where: { id: sessionId } })

      res.status(200).end()
    }
  } catch (error) {
    res.status(500).end()
    console.error(error)
  }
  await prisma.$disconnect()
}

export default handler
