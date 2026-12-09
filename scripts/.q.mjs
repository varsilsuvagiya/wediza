import postgres from "postgres";
const sql = postgres(process.env.DATABASE_URL, { prepare: false });
const q = process.argv[2];
try { console.log(JSON.stringify(await sql.unsafe(q), null, 1)); } catch (e) { console.log("ERR", e.message); }
await sql.end();
