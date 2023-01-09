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
 *     schedule-id String
 *
 *   Body: {
 *     startTime String?
 *     playlist-id String?
 *     channel-id String?
 *   }
 */
async function handler(req, res) {
  try {
    var id
    try {
      id = BigInt(req.headers['schedule-id'])
    } catch (error) {
      res.status(400).json({ error: 'INVALID_SCHEDULE_ID' })
      return
    }

    if (await verifyToken(prisma, req, res)) {
      await prisma.schedule.findFirstOrThrow({
        where: {
          id: id,
          owners: { some: { username: req.headers['username'] } },
        },
      })

      delete req.body['id']
      delete req.body['playlist']
      delete req.body['channel']
      delete req.body['owners']
      try {
        if (typeof req.body['playlistId'] !== 'undefined') {
          req.body['playlistId'] = BigInt(req.body['playlistId'])
        }
        if (typeof req.body['channelId'] !== 'undefined') {
          req.body['channelId'] = BigInt(req.body['channelId'])
        }
      } catch (error) {
        res.status(400).json({ error: 'INVALID_SCHEDULE_ID' })
        return
      }
      await prisma.schedule.update({ where: { id: id }, data: req.body })

      res.status(200).end()
    }
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error['code'] === 'P2025'
    ) {
      res.status(400).json({ error: 'INVALID_SCHEDULE_ID' })
    } else if (error instanceof PrismaClientValidationError) {
      res.status(400).json({ error: 'INVALID_FIELD' })
    } else if (
      error instanceof PrismaClientKnownRequestError &&
      error['code'] === 'P2003'
    ) {
      res.status(400).json({ error: 'INVALID_FIELD' })
    } else {
      res.status(500).end()
      console.error(error)
    }
  }
  await prisma.$disconnect()
}

export default handler
