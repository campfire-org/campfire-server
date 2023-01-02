import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'

const prisma = new PrismaClient()

async function handler(req, res) {
  try {
    if (typeof req.headers['username'] !== 'string') {
      res.status(400).json({ error: 'INVALID_USERNAME' })
    } else if (typeof req.headers['password-sha256'] !== 'string') {
      res.status(400).json({ error: 'INVALID_PASSWORD_SHA256' })
    } else {
      const user = await prisma.user.findFirst({
        where: {
          username: req.headers['username'],
        },
      })
      if (user == null) {
        res.status(400).json({ error: 'USER_NOT_FOUND' })
      } else if (user.passwordSha256 !== req.headers['password-sha256']) {
        res.status(400).json({ error: 'PASSWORD_INCORRECT' })
      } else {
        const token = uuidv4()
        const issuedAt = new Date()
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + 30)

        await prisma.session.create({
          data: {
            userId: user.id,
            token: token,
            issuedAt: issuedAt,
            expiresAt: expiresAt,
          },
        })
        res.status(200).json({
          token: token,
          issuedAt: issuedAt,
          expiresAt: expiresAt,
        })
      }
    }
    await prisma.$disconnect()
  } catch (error) {
    res.status(500).end()
    await prisma.$disconnect()
    throw error
  }
}

export default handler
