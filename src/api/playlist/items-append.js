import { PrismaClient } from '@prisma/client'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/index.js'
import verifyToken from '../user/_verify-token.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username String
 *     token String
 *     playlist-id String
 *
 *   Body: {
 *     media-id String[]
 *   }
 *
 * Response: {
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

    if (await verifyToken(prisma, req, res)) {
      var oldPlaylist = await prisma.playlist.findFirstOrThrow({
        where: {
          id: id,
          owners: { some: { username: req.headers['username'] } },
        },
      })

      try {
        const newPlaylist = await prisma.playlist.update({
          where: { id: id },
          data: {
            items: [].concat(
              oldPlaylist.items,
              req.body.map((x) => BigInt(x)),
            ),
          },
        })

        res
          .status(200)
          .json({ items: newPlaylist.items.map((x) => x.toString()) })
      } catch (error) {
        res.status(400).json({ error: 'INVALID_FIELD' })
      }
    }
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
