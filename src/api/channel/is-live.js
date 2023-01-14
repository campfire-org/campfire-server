import { PrismaClient } from '@prisma/client'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/index.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     channel-id String
 *
 * Response: {
 *   isLive Boolean
 * }
 */
async function handler(req, res) {
  try {
    var id
    try {
      id = BigInt(req.headers['channel-id'])
    } catch (error) {
      res.status(400).json({ error: 'INVALID_CHANNEL_ID' })
      return
    }

    try {
      await prisma.channel.findFirstOrThrow({ where: { id: id } })
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error['code'] === 'P2025'
      ) {
        res.status(400).json({ error: 'INVALID_CHANNEL_ID' })
      } else {
        res.status(500).end()
        console.error(error)
      }
    }

    var now = new Date()
    var channel
    try {
      channel = await prisma.channel.findFirstOrThrow({
        where: {
          id: id,
          schedules: { some: { startTime: { lte: new Date() } } },
        },
        include: {
          schedules: {
            orderBy: { startTime: 'desc' },
            take: 1,
            include: { playlist: true },
          },
        },
      })
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error['code'] === 'P2025'
      ) {
        res.status(200).json({ isLive: false })
      } else {
        res.status(500).end()
        console.error(error)
        return
      }
    }

    var duration = 0

    for (let i = 0; i < channel.schedules[0].playlist.items.length; i++) {
      const id = channel.schedules[0].playlist.items[i]

      try {
        const media = await prisma.media.findFirst({
          where: { id: id },
          select: { duration: true },
        })
        duration += media.duration
      } catch (error) {
        res.status(500).end()
      }
    }

    now = now.getTime()
    const startTime = channel.schedules[0].startTime.getTime()
    const endTime = startTime + duration
    const isLive = startTime < now && now < endTime

    res.status(200).json({
      isLive: isLive,
      liveSchedule: isLive ? channel.schedules[0].id.toString() : null,
    })
  } catch (error) {
    res.status(500).end()
    console.error(error)
  }
  await prisma.$disconnect()
}

export default handler
