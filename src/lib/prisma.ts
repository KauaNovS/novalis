import { PrismaClient } from '@prisma/client'
import databaseEnvironment from './database-environment.cjs'

// Fail closed when the explicit connection or its environment identity is missing.
// In particular, never fall back to integration variables shared with Production.
databaseEnvironment.assertDatabaseEnvironment(process.env)

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
