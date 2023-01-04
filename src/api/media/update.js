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
 *     username: String
 *     token: String
 *     media-id: String
 *
 *   Body: {
 *     url String?
 *     duration Int?
 *     title String?
 *     authors String[]
 *     public Boolean?
 *   }
 */
async function handler(req, res) {
  try {
    if (await verifyToken(prisma, req, res)) {
      var id
      try {
        id = BigInt(req.headers['media-id'])
      } catch (error) {
        res.status(400).json({ error: 'INVALID_MEDIA_ID' })
        return
      }

      await prisma.media.findFirstOrThrow({
        where: {
          id: id,
          owners: { some: { username: req.headers['username'] } },
        },
      })

      delete req.body['id']
      delete req.body['owners']
      delete req.body['playlists']
      await prisma.media.update({
        where: { id: id },
        data: req.body,
      })

      res.status(200).end()
    }
  } catch (error) {
    if (error['code'] === 'ERR_INVALID_ARG_TYPE') {
      res.status(400).json({ error: 'INVALID_BODY' })
    } else if (
      error instanceof PrismaClientKnownRequestError &&
      error['code'] === 'P2025'
    ) {
      res.status(400).json({ error: 'PERMISSION_DENIED' })
    } else if (error instanceof PrismaClientValidationError) {
      res.status(400).json({ error: 'INVALID_FIELD' })
    } else {
      res.status(500).end()
      console.error(error)
    }
  }
  await prisma.$disconnect()
}

export default handler
