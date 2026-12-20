import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "./generated/prisma/client"

function createPrismaClient() {
  const url = process.env.DATABASE_URL

  if (!url) {
    throw new Error("DATABASE_URL is not set")
  }

  // Accelerate URLs go through Prisma's proxy; anything else connects directly.
  if (url.startsWith("prisma+postgres://")) {
    return new PrismaClient({ accelerateUrl: url })
  }

  // `pg` treats these SSL modes as `verify-full` but warns that a future major
  // version will not. Naming it keeps the strict check and stops the warning.
  const connectionString = url.replace(
    /([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/,
    "$1verify-full"
  )

  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
}

const globalForPrisma = global as typeof globalThis & { prisma?: PrismaClient }

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}
