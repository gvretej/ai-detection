const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Ensure data directory exists for fallback JSON database
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const mockDbPath = path.join(dataDir, 'db.json');

// Helper to load/save JSON-based mock DB (fallback when XAMPP MySQL is offline)
function loadMockDb() {
  if (!fs.existsSync(mockDbPath)) {
    const initialDb = {
      users: [
        {
          id: 1,
          name: "Demo Admin",
          email: "admin@truthlens.com",
          password: "$2a$10$tMh4Hkpx80Kz7m1n5x/uUOzKjD/nF6uPZ/O85mR387a3tYp7U3H.O", // password is "admin123"
          role: "admin",
          subscription: "enterprise",
          words_scanned: 15420,
          word_limit: 100000,
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          name: "Demo User",
          email: "user@truthlens.com",
          password: "$2a$10$tMh4Hkpx80Kz7m1n5x/uUOzKjD/nF6uPZ/O85mR387a3tYp7U3H.O", // password is "admin123"
          role: "user",
          subscription: "free",
          words_scanned: 450,
          word_limit: 1000,
          created_at: new Date().toISOString()
        }
      ],
      reports: [],
      login_history: [],
      system_stats: [
        { id: 1, metric_name: "total_scans", metric_value: 1250 },
        { id: 2, metric_name: "total_words_analyzed", metric_value: 382400 }
      ]
    };
    fs.writeFileSync(mockDbPath, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  try {
    return JSON.parse(fs.readFileSync(mockDbPath, 'utf8'));
  } catch (err) {
    console.error("Error reading JSON db, resetting", err);
    return { users: [], reports: [], system_stats: [] };
  }
}

function saveMockDb(db) {
  fs.writeFileSync(mockDbPath, JSON.stringify(db, null, 2));
}

let pool = null;
let isFallback = false;

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306
};

async function initDb() {
  try {
    console.log("Connecting to MySQL server at", dbConfig.host);
    // 1. Connection without DB first to ensure DB exists
    const tempConnection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      port: dbConfig.port
    });

    const dbName = process.env.DB_NAME || 'truthlens_db';
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await tempConnection.end();

    // 2. Connect to the database and initialize tables
    pool = mysql.createPool({
      ...dbConfig,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log(`Database "${dbName}" loaded successfully. Setting up tables...`);

    // Create Tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'user',
        subscription VARCHAR(20) DEFAULT 'free',
        words_scanned INT DEFAULT 0,
        word_limit INT DEFAULT 1000,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id VARCHAR(100) PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        text_content LONGTEXT NOT NULL,
        ai_score INT NOT NULL,
        human_score INT NOT NULL,
        confidence_score INT NOT NULL,
        complexity_score INT NOT NULL,
        reading_time INT NOT NULL,
        total_words INT NOT NULL,
        ai_sentences INT NOT NULL,
        human_sentences INT NOT NULL,
        sentence_details LONGTEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS system_stats (
        id INT AUTO_INCREMENT PRIMARY KEY,
        metric_name VARCHAR(100) UNIQUE NOT NULL,
        metric_value INT DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS login_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        email VARCHAR(150) NOT NULL,
        status VARCHAR(20) NOT NULL,
        ip_address VARCHAR(60) DEFAULT 'unknown',
        user_agent VARCHAR(300) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Insert Default admin users if not exist
    const [rows] = await pool.query("SELECT * FROM users WHERE email = 'admin@truthlens.com'");
    if (rows.length === 0) {
      // password is 'admin123'
      const hashedPw = "$2a$10$tMh4Hkpx80Kz7m1n5x/uUOzKjD/nF6uPZ/O85mR387a3tYp7U3H.O";
      await pool.query(
        "INSERT INTO users (name, email, password, role, subscription, word_limit) VALUES (?, ?, ?, ?, ?, ?)",
        ["Demo Admin", "admin@truthlens.com", hashedPw, "admin", "enterprise", 100000]
      );
      await pool.query(
        "INSERT INTO users (name, email, password, role, subscription, word_limit) VALUES (?, ?, ?, ?, ?, ?)",
        ["Demo User", "user@truthlens.com", hashedPw, "user", "free", 1000]
      );
      console.log("Inserted initial demo users into MySQL DB.");
    }

    // Insert initial stats
    await pool.query("INSERT IGNORE INTO system_stats (metric_name, metric_value) VALUES ('total_scans', 1250)");
    await pool.query("INSERT IGNORE INTO system_stats (metric_name, metric_value) VALUES ('total_words_analyzed', 382400)");

    console.log("XAMPP MySQL database initialization complete!");
  } catch (error) {
    console.warn("=================================================================");
    console.warn("WARNING: Unable to connect to XAMPP MySQL database.");
    console.warn("Error message:", error.message);
    console.warn("Defaulting to local JSON-based mock database (data/db.json).");
    console.warn("This allows the app to be fully functional even without XAMPP MySQL.");
    console.warn("=================================================================");
    isFallback = true;
    loadMockDb(); // trigger mock db creation
  }
}

// DB wrappers to support both MySQL and Fallback JSON DB seamlessly
const db = {
  query: async (sql, params = []) => {
    if (!pool || isFallback) {
      return executeMockQuery(sql, params);
    }
    try {
      return await pool.query(sql, params);
    } catch (err) {
      console.error("MySQL query error:", err);
      throw err;
    }
  },
  isFallback: () => isFallback
};

// Simple SQL query parser / emulator for JSON fallback database
function executeMockQuery(sql, params) {
  const mdb = loadMockDb();
  const sqlLower = sql.toLowerCase().trim();

  // 1. SELECT * FROM users WHERE email = ?
  if (sqlLower.startsWith("select * from users where email = ?")) {
    const email = params[0];
    const user = mdb.users.find(u => u.email === email);
    return [user ? [user] : []];
  }

  // 2. SELECT * FROM users WHERE id = ?
  if (sqlLower.startsWith("select * from users where id = ?")) {
    const id = parseInt(params[0]);
    const user = mdb.users.find(u => u.id === id);
    return [user ? [user] : []];
  }

  // 3. SELECT * FROM users (admin view)
  if (sqlLower.startsWith("select id, name, email, role, subscription, words_scanned, word_limit, created_at from users")) {
    const users = mdb.users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      subscription: u.subscription,
      words_scanned: u.words_scanned,
      word_limit: u.word_limit,
      created_at: u.created_at
    }));
    return [users];
  }

  // 4. INSERT INTO users
  if (sqlLower.startsWith("insert into users")) {
    const name = params[0];
    const email = params[1];
    const password = params[2];
    const role = params[3] || 'user';
    const subscription = params[4] || 'free';
    const word_limit = params[5] || 1000;

    const newId = mdb.users.length > 0 ? Math.max(...mdb.users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      name,
      email,
      password,
      role,
      subscription,
      words_scanned: 0,
      word_limit,
      created_at: new Date().toISOString()
    };
    mdb.users.push(newUser);
    saveMockDb(mdb);
    return [{ insertId: newId }];
  }

  // 5. UPDATE users SET words_scanned = ... WHERE id = ?
  if (sqlLower.includes("update users set words_scanned")) {
    const wordsScanned = params[0];
    const userId = parseInt(params[1]);
    const user = mdb.users.find(u => u.id === userId);
    if (user) {
      user.words_scanned = wordsScanned;
      saveMockDb(mdb);
    }
    return [{ affectedRows: user ? 1 : 0 }];
  }

  // 6. UPDATE users SET password = ? WHERE email = ?
  if (sqlLower.includes("update users set password = ? where email = ?")) {
    const password = params[0];
    const email = params[1];
    const user = mdb.users.find(u => u.email === email);
    if (user) {
      user.password = password;
      saveMockDb(mdb);
    }
    return [{ affectedRows: user ? 1 : 0 }];
  }

  // 7. INSERT INTO reports
  if (sqlLower.startsWith("insert into reports")) {
    const [
      id, user_id, title, text_content, ai_score, human_score,
      confidence_score, complexity_score, reading_time, total_words,
      ai_sentences, human_sentences, sentence_details
    ] = params;

    const newReport = {
      id,
      user_id: parseInt(user_id),
      title,
      text_content,
      ai_score: parseInt(ai_score),
      human_score: parseInt(human_score),
      confidence_score: parseInt(confidence_score),
      complexity_score: parseInt(complexity_score),
      reading_time: parseInt(reading_time),
      total_words: parseInt(total_words),
      ai_sentences: parseInt(ai_sentences),
      human_sentences: parseInt(human_sentences),
      sentence_details,
      created_at: new Date().toISOString()
    };
    mdb.reports.push(newReport);
    saveMockDb(mdb);
    return [{ affectedRows: 1 }];
  }

  // 8. SELECT * FROM reports WHERE user_id = ?
  if (sqlLower.startsWith("select * from reports where user_id = ?")) {
    const userId = parseInt(params[0]);
    const reports = mdb.reports.filter(r => r.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return [reports];
  }

  // 9. SELECT * FROM reports WHERE id = ?
  if (sqlLower.startsWith("select * from reports where id = ?")) {
    const id = params[0];
    const report = mdb.reports.find(r => r.id === id);
    return [report ? [report] : []];
  }

  // 10. DELETE FROM reports WHERE id = ?
  if (sqlLower.startsWith("delete from reports where id = ?")) {
    const id = params[0];
    const initialLen = mdb.reports.length;
    mdb.reports = mdb.reports.filter(r => r.id !== id);
    saveMockDb(mdb);
    return [{ affectedRows: initialLen - mdb.reports.length }];
  }

  // 11. SELECT * FROM system_stats OR admin summary stats
  if (sqlLower.includes("system_stats")) {
    return [mdb.system_stats];
  }

  // 12b. INSERT INTO login_history
  if (sqlLower.startsWith("insert into login_history")) {
    const [user_id, email, status, ip_address, user_agent] = params;
    const entry = {
      id: (mdb.login_history || []).length + 1,
      user_id,
      email,
      status,
      ip_address,
      user_agent,
      created_at: new Date().toISOString()
    };
    if (!mdb.login_history) mdb.login_history = [];
    mdb.login_history.unshift(entry);
    saveMockDb(mdb);
    return [{ insertId: entry.id }];
  }

  // 12c. SELECT login_history
  if (sqlLower.startsWith("select * from login_history")) {
    const history = (mdb.login_history || []).slice(0, 100);
    return [history];
  }

  if (sqlLower.includes("select count(*)")) {
    if (sqlLower.includes("users")) {
      return [[{ count: mdb.users.length }]];
    }
    if (sqlLower.includes("reports")) {
      return [[{ count: mdb.reports.length }]];
    }
  }

  // 12. UPDATE system_stats
  if (sqlLower.includes("update system_stats set metric_value")) {
    const value = params[0];
    const name = params[1];
    const stat = mdb.system_stats.find(s => s.metric_name === name);
    if (stat) {
      stat.metric_value = value;
    } else {
      mdb.system_stats.push({ id: mdb.system_stats.length + 1, metric_name: name, metric_value: value });
    }
    saveMockDb(mdb);
    return [{ affectedRows: 1 }];
  }

  console.warn("UNMATCHED MOCK QUERY:", sql, params);
  return [[]];
}

module.exports = {
  db,
  initDb
};
