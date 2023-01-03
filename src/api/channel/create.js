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
 *     name String?
 *   }
 *
 * Response: {
 *   id String // parsed from BigInt
 * }
 */
async function handler(req, res) {
  try {
    if (await verifyToken(prisma, req, res)) {
      const savedChannel = await prisma.channel.create({
        data: {
          name:
            typeof req.body['name'] === 'string'
              ? req.body['name']
              : null,
          owners: { connect: [{ username: req.headers['username'] }] },
        },
      })
      res.status(200).json({ id: savedChannel.id.toString() })
    }
    await prisma.$disconnect()
  } catch (error) {
    res.status(500).end()
    await prisma.$disconnect()
    console.error(error)
  }
}

export default handler
