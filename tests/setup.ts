import { config } from "dotenv";

config({ path: ".env" });

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    "postgresql://masterphd:masterphd@localhost:5432/master_phd_test?schema=public";
}
