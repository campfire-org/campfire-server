import { PrismaClient } from '@prisma/client'
import { PrismaClientValidationError } from '@prisma/client/runtime/index.js'
import verifyToken from '../user/_verify-token.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username String
 *     token String
 *
 *   Body: {
 *     displayName String?
 *   }
 */
async function handler(req, res) {
  try {
    const verified = await verifyToken(prisma, req, res)
    if (verified) {
      if (typeof req.body['id'] !== 'undefined') {
        res.status(400).json({ error: 'INVALID_FIELD' })
      } else {
        try {
          await prisma.profile.update({
            where: {
              id: (
                await prisma.user.findUnique({
                  where: { username: req.headers['username'] },
                })
              ).id,
            },
            data: req.body,
          })
          res.status(200).end()
        } catch (error) {
          if (error instanceof PrismaClientValidationError) {
            res.status(400).json({ error: 'INVALID_FIELD' })
          } else {
            console.error(error)
            res.status(500).end()
          }
        }
      }
    }
    await prisma.$disconnect()
  } catch (error) {
    res.status(500).end()
    await prisma.$disconnect()
    console.error(error)
  }
}

export default handler
