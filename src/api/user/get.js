import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username String
 *
 * Response: {
 *   id String
 *   username String
 *   isSuperuser Boolean
 *   channels String[]
 * }
 */
async function handler(req, res) {
  try {
    if (typeof req.headers['username'] !== 'string') {
      res.status(400).json({ error: 'INVALID_USERNAME' })
      return
    }

    const user = await prisma.user.findFirstOrThrow({
      where: { username: req.headers['username'] },
      include: { channels: true },
    })
    user.id = user.id.toString()
    // TODO: Preprocess data by not selecting unused columns
    delete user.passwordSha256
    user.channels = user.channels.map((x) => {
      x.id = x.id.toString()
      return x
    })

    res.status(200).json(user)
  } catch (error) {
    res.status(500).end()
    console.error(error)
  }
  await prisma.$disconnect()
}

export default handler
