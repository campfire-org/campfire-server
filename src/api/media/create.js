import { PrismaClient } from '@prisma/client'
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
 *     url String
 *     duration Int
 *   }
 *
 * Response: {
 *   id String
 * }
 */
async function handler(req, res) {
  try {
    if (await verifyToken(prisma, req, res)) {
      if (typeof req.body['duration'] !== 'number') {
        res.status(400).json({ error: 'INVALID_MEDIA_DURATION' })
      } else {
        try {
          const url = new URL(req.body['url'])
          const savedMedia = await prisma.media.create({
            data: { url: url.toString(), duration: req.body['duration'] },
          })
          res.status(200).json({ id: savedMedia.id.toString() })
        } catch (error) {
          if (error['code'] === 'ERR_INVALID_URL') {
            res.status(400).json({ error: 'INVALID_MEDIA_URL' })
          } else {
            res.status(500).end()
            console.error(error)
          }
        }
      }
    }
    await prisma.$disconnect()
  } catch (error) {
    res.status(500).end()
    await prisma.$disconnect()
    console.error(error)
  }
}

export default handler
