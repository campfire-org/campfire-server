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
 * Response: {
 *   id String
 * }
 */
async function handler(req, res) {
  try {
    if (verifyToken(prisma, req, res)) {
      const savedPlaylist = await prisma.playlist.create({
        data: { owners: { connect: [{ username: req.headers['username'] }] } },
      })
      res.status(200).json({ id: savedPlaylist.id.toString() })
    }
  } catch (error) {
    res.status(500).end()
    console.error(error)
  }
  await prisma.$disconnect()
}

export default handler
