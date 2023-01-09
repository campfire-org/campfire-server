import { PrismaClient } from '@prisma/client'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/index.js'
import validator from 'validator'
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
 *     startTime String
 *     playlistId String
 *     channelId String
 *   }
 *
 * Response: {
 *   id String
 * }
 */
async function handler(req, res) {
  try {
    var startTime
    var playlistId
    var channelId
    try {
      if (!validator.isISO8601(req.body['startTime'])) {
        throw new Error()
      }
      startTime = new Date(req.body['startTime'])
      playlistId = BigInt(req.body['playlistId'])
      channelId = BigInt(req.body['channelId'])
    } catch (error) {
      res.status(400).json({ error: 'INVALID_FIELD' })
      return
    }

    if (await verifyToken(prisma, req, res)) {
      const savedSchedule = await prisma.schedule.create({
        data: {
          startTime: startTime,
          playlistId: playlistId,
          channelId: channelId,
          owners: { connect: { username: req.headers['username'] } },
        },
      })
      res.status(200).json({ id: savedSchedule.id.toString() })
    }
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error['code'] === 'P2003'
    ) {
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
