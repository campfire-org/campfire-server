import { PrismaClient } from '@prisma/client'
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
 *     playlist-id String
 *     channel-id String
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
      playlistId = BigInt(req.body['playlist-id'])
      channelId = BigInt(req.body['channel-id'])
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
        },
      })
      res.status(200).json({ id: savedSchedule.id.toString() })
    }
  } catch (error) {
    res.status(500).end()
    console.error(error)
  }
  await prisma.$disconnect()
}

export default handler
