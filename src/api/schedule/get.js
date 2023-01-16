import { PrismaClient } from '@prisma/client'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/index.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     schedule-id String
 *
 * Response: {
 *   id String
 *   startTime String
 *   playlistId String
 *   channelId String
 *   owners String[]
 * }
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

    const schedule = await prisma.schedule.findFirstOrThrow({
      where: { id: id },
      include: { owners: true },
    })

    schedule.id = schedule.id.toString()
    schedule.startTime = schedule.startTime.toJSON()
    schedule.playlistId = schedule.playlistId.toString()
    schedule.channelId = schedule.channelId.toString()
    // TODO: Preprocess data by not selecting unused columns
    schedule.owners = schedule.owners.map((x) => ({
      id: x.id.toString(),
      username: x.username,
    }))

    res.status(200).json(schedule)
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error['code'] === 'P2025'
    ) {
      res.status(400).json({ error: 'INVALID_SCHEDULE_ID' })
    } else {
      res.status(500).end()
      console.error(error)
    }
  }
  await prisma.$disconnect()
}

export default handler
