async function verifyToken(prisma, req, res) {
  try {
    if (typeof req.headers['username'] !== 'string') {
      res.status(400).json({ error: 'INVALID_USERNAME' })
      return false
    } else if (typeof req.headers['token'] !== 'string') {
      res.status(400).json({ error: 'INVALID_TOKEN' })
      return false
    } else {
      const session = await prisma.session.findFirst({
        where: {
          userId: (
            await prisma.user.findUniqueOrThrow({
              where: {
                username: req.headers['username'],
              },
            })
          ).id,
          token: req.headers['token'],
        },
      })
      if (session == null) {
        res.status(400).json({ error: 'INVALID_TOKEN' })
        return false
      } else {
        // FIXME: Verify if the token has expired
        return true
      }
    }
  } catch (error) {
    if (error['code'] === 'P2025') {
      res.status(400).json({ error: 'USER_NOT_FOUND' })
      return false
    } else {
      throw error
    }
  }
}

export default verifyToken
