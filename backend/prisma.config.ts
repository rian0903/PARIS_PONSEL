import path from 'node:path'

// This file ensures Prisma CLI automatically loads .env
// See: https://pris.ly/prisma-config-env-vars

export default {
  earlyAccess: true,
  schema: {
    kind: 'single',
    filePath: path.join(__dirname, 'prisma', 'schema.prisma'),
  },
}
