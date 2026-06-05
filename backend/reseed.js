require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function reseed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'truthlens_db'
  });

  const hash = await bcrypt.hash('admin123', 10);
  console.log('Generated hash:', hash);

  // Delete old demo users and re-insert with fresh hash
  await conn.query("DELETE FROM users WHERE email IN ('admin@truthlens.com', 'user@truthlens.com')");

  await conn.query(
    "INSERT INTO users (name, email, password, role, subscription, word_limit) VALUES (?, ?, ?, ?, ?, ?)",
    ["Demo Admin", "admin@truthlens.com", hash, "admin", "enterprise", 100000]
  );
  await conn.query(
    "INSERT INTO users (name, email, password, role, subscription, word_limit) VALUES (?, ?, ?, ?, ?, ?)",
    ["Demo User", "user@truthlens.com", hash, "user", "free", 1000]
  );

  console.log("✅ Reseeded admin@truthlens.com and user@truthlens.com with password: admin123");
  await conn.end();
}

reseed().catch(err => {
  console.error("❌ Reseed failed:", err.message);
  process.exit(1);
});
