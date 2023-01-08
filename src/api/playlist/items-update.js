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
 *     <item-index>: <media-id String>
 *   }
 *
 * Response: {
 *   items: String[]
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

      for (const i in req.body) {
        if (Object.hasOwnProperty.call(req.body, i)) {
          try {
            oldPlaylist.items[parseInt(i, 10)] = BigInt(req.body[i])
            // if the index is larger than original length, the items will be appended to the last in the database, e.g.
            //    original: [2n, 3n, 5n, 7n, 11n]
            // update data: [<12 empty items>, 13n, 17n]
            //      result: [2n, 3n, 5n, 7n, 11n, 13n, 17n]
          } catch (error) {
            res.status(400).json({ error: 'INVALID_FIELD' })
          }
        }
      }

      const newPlaylist = await prisma.playlist.update({
        where: { id: id },
        data: { items: oldPlaylist.items },
      })

      res
        .status(200)
        .json({ items: newPlaylist.items.map((x) => x.toString()) })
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
