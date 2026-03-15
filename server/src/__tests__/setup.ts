import { config } from 'dotenv'

config({ path: '.env.test' })

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key'
process.env.NODE_ENV = 'test'
