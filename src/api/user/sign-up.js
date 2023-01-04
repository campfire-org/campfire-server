import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * [POST]
 *
 * Request:
 *   Headers:
 *     username String
 *     password-sha256 String
 */
async function handler(req, res) {
  try {
    // TODO: Implement sign up coupon code (?)
    if (typeof req.headers['username'] !== 'string') {
      res.status(400).json({ error: 'INVALID_USERNAME' })
    } else if (req.headers['username'].match(/^[A-z0-9_-]{2,48}$/) === null) {
      res.status(400).json({ error: 'INVALID_USERNAME' })
    } else if (typeof req.headers['password-sha256'] !== 'string') {
      res.status(400).json({ error: 'INVALID_PASSWORD_SHA256' })
    } else if (req.headers['password-sha256'].length != 44) {
      res.status(400).json({ error: 'INVALID_PASSWORD_SHA256' })
    } else {
      if (
        (await prisma.user.count({
          where: { username: req.headers['username'] },
        })) !== 0
      ) {
        res.status(400).json({ error: 'USERNAME_NOT_AVAILABLE' })
      } else {
        var isSuperuser = false
        if ((await prisma.user.count()) === 0) {
          isSuperuser = true
        }
        const savedUser = await prisma.user.create({
          data: {
            username: req.headers['username'],
            passwordSha256: req.headers['password-sha256'],
            isSuperuser,
          },
        })

        await prisma.profile.create({
          data: {
            id: savedUser.id,
          },
        })

        res.status(200).end()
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
