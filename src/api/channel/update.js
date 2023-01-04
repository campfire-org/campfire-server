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
 *     id String
 *
 *   Body: {
 *     name String?
 *   }
 */
async function handler(req, res) {
  try {
    if (await verifyToken(prisma, req, res)) {
      // FIXME: Check if the user has the ownership of the channel
      delete req.body['id']
      try {
        const id = BigInt(req.headers['channel-id'])
        await prisma.channel.update({
          where: { id: id },
          data: req.body,
        })
        res.status(200).end()
      } catch (error) {
        if (error instanceof TypeError) {
          res.status(400).json({ error: 'INVALID_CHANNEL_ID' })
        } else if (error instanceof PrismaClientValidationError) {
          res.status(400).json({ error: 'INVALID_FIELD' })
        } else {
          res.status(500).end()
        }
      }
    }
    await prisma.$disconnect()
  } catch (error) {
    if (error['code'] === 'ERR_INVALID_ARG_TYPE') {
      res.status(400).json({ error: 'INVALID_BODY' })
    } else {
      res.status(500).end()
      console.error(error)
    }
    await prisma.$disconnect()
  }
}

export default handler
