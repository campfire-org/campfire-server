import * as dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import morgan from 'morgan'
import chalk from 'chalk'

const app = express()

app.use(
  morgan((tokens, req, res) => {
    const method = (() => {
      const temp = `[${tokens.method(req, res)}]`
      switch (temp) {
        case '[GET]':
          return chalk.green('[    GET]')
        case '[HEAD]':
          return chalk.greenBright('[   HEAD]')
        case '[POST]':
          return chalk.yellow('[   POST]')
        case '[PUT]':
          return chalk.yellowBright('[    PUT]')
        case '[PATCH]':
          return chalk.cyan('[  PATCH]')
        case '[DELETE]':
          return chalk.red('[ DELETE]')
        case '[OPTIONS]':
          return chalk.blueBright('[OPTIONS]')
        default:
          return chalk.grey(temp)
      }
    })()
    const url = tokens.url(req, res)
    const status = (() => {
      const temp = tokens.status(req, res)
      if (temp == 418) {
        return chalk.bgBlueBright(temp)
      } else if (temp < 200) {
        return chalk.blueBright(temp)
      } else if (temp < 300) {
        return chalk.greenBright(temp)
      } else if (temp < 400) {
        return chalk.yellowBright(temp)
      } else if (temp < 500) {
        return chalk.redBright(temp)
      } else {
        return chalk.bgRed(temp)
      }
    })()
    const contentLength = tokens.res(req, res, 'content-length')
    const respondTime = tokens['response-time'](req, res)
    return [method, url, status, contentLength, '-', respondTime, 'ms'].join(
      ' ',
    )
  }),
)

app.use(express.json())

app.use((req, res, next) => {
  res.contentType('application/json')
  next()
})

app.get('/', (req, res) => {
  res.status(200).json({ message: 'Hello! This is a Campfire server.' })
})

import userSignUp from './api/user/sign-up.js'
app.post('/api/user/sign-up', userSignUp)

import userSignIn from './api/user/sign-in.js'
app.post('/api/user/sign-in', userSignIn)

import userSignOut from './api/user/sign-out.js'
app.post('/api/user/sign-out', userSignOut)

import userGet from './api/user/get.js'
app.post('/api/user/get', userGet)

import profileGet from './api/profile/get.js'
app.post('/api/profile/get', profileGet)

import profileUpdate from './api/profile/update.js'
app.post('/api/profile/update', profileUpdate)

import channelCreate from './api/channel/create.js'
app.post('/api/channel/create', channelCreate)

import channelUpdate from './api/channel/update.js'
app.post('/api/channel/update', channelUpdate)

import channelGet from './api/channel/get.js'
app.post('/api/channel/get', channelGet)

import channelIsLive from './api/channel/is-live.js'
app.post('/api/channel/is-live', channelIsLive)

import scheduleCreate from './api/schedule/create.js'
app.post('/api/schedule/create', scheduleCreate)

import scheduleUpdate from './api/schedule/update.js'
app.post('/api/schedule/update', scheduleUpdate)

import scheduleGet from './api/schedule/get.js'
app.post('/api/schedule/get', scheduleGet)

import playlistCreate from './api/playlist/create.js'
app.post('/api/playlist/create', playlistCreate)

import playlistItemsAmount from './api/playlist/items-amount.js'
app.post('/api/playlist/items-amount', playlistItemsAmount)

import playlistItemsUpdate from './api/playlist/items-update.js'
app.post('/api/playlist/items-update', playlistItemsUpdate)

import playlistItemsAppend from './api/playlist/items-append.js'
app.post('/api/playlist/items-append', playlistItemsAppend)

import playlistItemsRemove from './api/playlist/items-remove.js'
app.post('/api/playlist/items-remove', playlistItemsRemove)

import playlistGet from './api/playlist/get.js'
app.post('/api/playlist/get', playlistGet)

import mediaCreate from './api/media/create.js'
app.post('/api/media/create', mediaCreate)

import mediaUpdate from './api/media/update.js'
app.post('/api/media/update', mediaUpdate)

import mediaGet from './api/media/get.js'
app.post('/api/media/get', mediaGet)

app.listen(process.env.PORT, () => {
  console.log(`Server started at port ${chalk.blueBright(process.env.PORT)}.`)
})
