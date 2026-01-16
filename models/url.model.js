import { text, pgTable, varchar ,uuid ,timestamp} from "drizzle-orm/pg-core";
import { usersTable } from "./user.model.js";

export const urlsTable = pgTable("url",{
  id: uuid().primaryKey().defaultRandom(),
  shortcode: varchar('code',{length:155}).unique().notNull(),
  targetURL: text('target_url').notNull(),
  userId: uuid('user_id').references(()=> usersTable.id).notNull(),
  createdAT: timestamp('created_at').defaultNow().notNull(),
  updatedAT: timestamp('updated_at').$onUpdate(()=> new Date()),
})