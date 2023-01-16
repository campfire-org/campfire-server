import { PrismaClient } from '@prisma/client'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/index.js'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     media-id String
 *
 * Response: {
 *   id String
 *   url String
 *   duration Number
 *   title String?
 *   authors String[]
 *   public Boolean
 * }
 */
async function handler(req, res) {
  try {
    var id
    try {
      id = BigInt(req.headers['media-id'])
    } catch (error) {
      res.status(400).json({ error: 'INVALID_MEDIA_ID' })
      return
    }

    const media = await prisma.media.findFirstOrThrow({
      where: { id: id },
      include: {
        owners: { select: { id: true, username: true } },
      },
    })

    media.id = media.id.toString()
    media.owners = media.owners.map((x) => ({
      id: x.id.toString(),
      username: x.username,
    }))

    res.status(200).json(media)
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error['code'] === 'P2025'
    ) {
      res.status(400).json({ error: 'INVALID_MEDIA_ID' })
    } else {
      res.status(500).end()
      console.error(error)
    }
  }
  await prisma.$disconnect()
}

export default handler
