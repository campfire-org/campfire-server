import { PrismaClient } from '@prisma/client'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/index.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     playlist-id String
 *
 * Response: {
 *   items-amount: Number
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

    const itemsAmount = (
      await prisma.playlist.findFirstOrThrow({
        where: { id: id },
        include: { items: true },
      })
    ).items.length

    res.status(200).json({ 'items-amount': itemsAmount })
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
