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
 *   name String
 *   schedule String[]
 *   owners String[]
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

    const channel = await prisma.channel.findFirstOrThrow({
      where: { id: id },
      include: { schedules: { orderBy: { startTime: 'desc' } }, owners: true },
    })

    channel.id = channel.id.toString()
    channel.schedules = channel.schedules.map((x) => x.id.toString())
    // TODO: Preprocess data by not selecting unused columns
    channel.owners = channel.owners.map((x) => ({
      id: x.id.toString(),
      username: x.username,
    }))
    res.status(200).json(channel)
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
  await prisma.$disconnect()
}

export default handler
