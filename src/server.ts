import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import helmet from 'helmet'

import { isTest } from '../env.ts'
import authRoutes from './routes/authRoutes.ts'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.ts'

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(
  morgan('dev', {
    skip: () => isTest(),
  })
)

app.get('/health', (req, res) => {
  res.status(200).json({
    message: 'OK',
  })
})

app.use('/api/auth', authRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

export { app }
export default app