import { PrismaClient } from '@prisma/client'
import { PrismaClientValidationError } from '@prisma/client/runtime/index.js'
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
 *     title String?
 *     authors String[]
 *     public Boolean? @default(false)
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
          req.body['url'] = url.toString()
          delete req.body['id']
          req.body['owners'] = {
            connect: [{ username: req.headers['username'] }],
          }
          const savedMedia = await prisma.media.create({
            data: req.body,
          })
          res.status(200).json({ id: savedMedia.id.toString() })
        } catch (error) {
          if (error['code'] === 'ERR_INVALID_URL') {
            res.status(400).json({ error: 'INVALID_MEDIA_URL' })
          } else if (error instanceof PrismaClientValidationError) {
            res.status(400).json({ error: 'INVALID_FIELD' })
          } else {
            console.error(error)
            res.status(500).end()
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
