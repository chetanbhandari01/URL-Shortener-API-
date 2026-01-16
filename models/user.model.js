import { text, pgTable, varchar ,uuid ,timestamp} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),

  firstname: varchar('first_name',{ length: 55 }).notNull(),
  lastname: varchar('last_name',{ length: 55 }),
  
  email: varchar({length:255}).notNull(),

  password: text().notNull(),
  salt: text().notNull(),

  createdAT: timestamp('created_at').defaultNow().notNull(),
  updatedAT: timestamp('updated_at').$onUpdate(()=> new Date()),
});

