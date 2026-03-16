import "dotenv/config";
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import { users } from "./schema";
import { eq } from "drizzle-orm";
import { User } from "./types";

const client = createClient({
  url: process.env.TURSO_URL!,
  authToken: process.env.TURSO_AUTH,
});

const db = drizzle(client);

export const getUsers = async ({
  email,
}: {
  email: string;
}): Promise<User | undefined> => {
  try {
    const data = await db.select().from(users).where(eq(users.email, email)).get();
    return data
  } catch (error) {
    throw new Error((error as Error).message);
  }
};

export const writeUser = async ({email, password} : {email: string, password: string}) => {
  try {
    await db.insert(users).values({email, password});
  } catch (error) {
    throw new Error((error as Error).message);
  }
}
