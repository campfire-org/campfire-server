import { PrismaClient } from '@prisma/client'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/index.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     playlist-id
 *
 * Response: {
 *   id String
 *   items String[]
 * }
 */
async function handler(req, res) {
  try {
    var id
    try {
      id = BigInt(req.headers['playlist-id'])
    } catch (error) {
      res.status(400).json({ error: 'INVALID_PLAYLIST_ID' })
      return
    }

    const playlist = await prisma.playlist.findFirstOrThrow({
      where: { id: id },
      include: {
        schedules: { select: { id: true } },
        owners: { select: { id: true, username: true } },
      },
    })

    playlist.id = playlist.id.toString()
    playlist.items = playlist.items.map((x) => x.toString())
    playlist.owners = playlist.owners.map((x) => ({
      id: x.id.toString(),
      username: x.username,
    }))
    playlist.schedules = playlist.schedules.map((x) => x.id.toString())

    res.status(200).json(playlist)
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error['code'] === 'P2025'
    ) {
      res.status(400).json({ error: 'INVALID_PLAYLIST_ID' })
    } else {
      res.status(500).end()
      console.error(error)
    }
  }
  await prisma.$disconnect()
}

export default handler
