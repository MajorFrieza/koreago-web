import { getDatabase } from '@netlify/database'
import { drizzle } from 'drizzle-orm/netlify-db'
import * as schema from './schema.js'

function connect() {
  return drizzle({ schema, client: getDatabase() })
}

let database: ReturnType<typeof connect> | undefined

export function getDb() {
  return database ??= connect()
}
