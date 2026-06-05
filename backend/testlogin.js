require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function testLogin() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'truthlens_db'
  });

  const [rows] = await conn.query("SELECT id, name, email, password, role FROM users WHERE email = ?", ['admin@truthlens.com']);
  
  if (!rows || rows.length === 0) {
    console.log("❌ User NOT found in database!");
  } else {
    const user = rows[0];
    console.log("✅ User found:", user.name, user.email, user.role);
    console.log("   Stored hash:", user.password);
    
    const match = await bcrypt.compare('admin123', user.password);
    console.log("   Password 'admin123' matches:", match ? "✅ YES" : "❌ NO");
  }

  await conn.end();
}

testLogin().catch(err => console.error("Error:", err.message));
