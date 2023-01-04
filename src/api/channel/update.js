import { PrismaClient } from '@prisma/client'
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from '@prisma/client/runtime/index.js'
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
      try {
        delete req.body['id']
        const id = BigInt(req.headers['channel-id'])
        await prisma.channel.findFirstOrThrow({
          where: {
            id: id,
            owners: { some: { username: req.headers['username'] } },
          },
        })
        await prisma.channel.update({
          where: { id: id },
          data: req.body,
        })
        res.status(200).end()
      } catch (error) {
        if (error['code'] === 'ERR_INVALID_ARG_TYPE') {
          res.status(400).json({ error: 'INVALID_BODY' })
        } else if (error instanceof PrismaClientKnownRequestError) {
          res.status(400).json({ error: 'PERMISSION_DENIED' })
        } else if (error instanceof TypeError) {
          res.status(400).json({ error: 'INVALID_CHANNEL_ID' })
        } else if (error instanceof PrismaClientValidationError) {
          res.status(400).json({ error: 'INVALID_FIELD' })
        } else {
          console.error(error)
          res.status(500).end()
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
