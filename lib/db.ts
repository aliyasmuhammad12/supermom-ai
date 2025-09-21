import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

let db: ReturnType<typeof drizzle<typeof schema>>;

export function getDb() {
  if (!db) {
    // Use hardcoded connection string to avoid environment variable issues
    const connectionString = "postgresql://postgres.hhdwnjezntztueiuznwn:blamed-MARIGOLD-front@aws-0-us-east-1.pooler.supabase.com:6543/postgres";
    
    const client = new Client({
      connectionString: connectionString,
    });
    client.connect();
    db = drizzle(client, { schema });
  }
  
  return db;
}
