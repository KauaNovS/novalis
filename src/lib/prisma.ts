import { PrismaClient } from '@prisma/client'
import databaseEnvironment from './database-environment.cjs'

// Next inspects route modules during `next build` without executing a request.
// Validate the connection at runtime, when the deployment environment is known.
// Never fall back to integration variables shared with Production.
if (process.env.NEXT_PHASE !== 'phase-production-build') {
  databaseEnvironment.assertDatabaseEnvironment(process.env)
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
