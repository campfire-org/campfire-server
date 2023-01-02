async function verifyToken(prisma, username, token) {
  try {
    if (typeof username !== 'string') {
      throw { error: 'INVALID_USERNAME' }
    } else if (typeof token !== 'string') {
      throw { error: 'INVALID_TOKEN' }
    } else {
      const session = await prisma.session.findFirst({
        where: {
          userId: (
            await prisma.user.findUniqueOrThrow({
              where: {
                username: username,
              },
            })
          ).id,
          token: token,
        },
      })
      if (session == null) {
        throw { error: 'INCORRECT_TOKEN' }
      } else {
        return true
      }
    }
  } catch (error) {
    if (error['code'] === 'P2025') {
      throw { error: 'USER_NOT_FOUND' }
    } else {
      throw error
    }
  }
}

export default verifyToken
