const { Client } = require("pg");

async function main() {
  const c = new Client({
    connectionString: process.env.DATABASE_URL,
  });
  try {
    await c.connect();
    const r = await c.query("SELECT 1 AS one");
    console.log("PG OK", r.rows);
  } catch (e) {
    console.error("PG ERR", e.message);
    process.exit(1);
  } finally {
    await c.end();
  }
}

main();
