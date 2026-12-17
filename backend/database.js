const { Pool } = require("pg");

// All database access goes through this module. The server never
// talks to Postgres directly, so swapping engines touches one file.
//
// DATABASE_URL comes from the environment, e.g.
// postgres://user:password@host:5432/dbname
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined
});

pool.on("error", (err) => {
  console.error("Unexpected Postgres pool error:", err.message);
});

async function query(text, params) {
  return pool.query(text, params);
}

// ---------- users ----------

async function createUser(name, email, passwordHash) {
  const result = await query(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id",
    [name, email, passwordHash]
  );
  return result.rows[0];
}

async function findUser(email) {
  const result = await query(
    "SELECT id, name, email, password FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0] || null;
}

async function getAllUsers() {
  const result = await query("SELECT id, name, email FROM users ORDER BY id");
  return result.rows;
}

async function updateUser(name, email, id) {
  const result = await query(
    "UPDATE users SET name = $1, email = $2 WHERE id = $3",
    [name, email, id]
  );
  return result.rowCount; // 0 when the id does not exist
}

async function deleteUser(id) {
  const result = await query("DELETE FROM users WHERE id = $1", [id]);
  return result.rowCount;
}

// ---------- otp codes ----------

async function saveOTP(email, code, expiresAt) {
  await query(
    `INSERT INTO otp_codes (email, code, expires_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET
       code = EXCLUDED.code,
       expires_at = EXCLUDED.expires_at,
       created_at = now()`,
    [email, code, expiresAt]
  );
}

async function findOTP(email) {
  const result = await query("SELECT * FROM otp_codes WHERE email = $1", [email]);
  return result.rows[0] || null;
}

async function deleteOTP(email) {
  await query("DELETE FROM otp_codes WHERE email = $1", [email]);
}

// ---------- magic-link tokens ----------

async function saveToken(token, email, expiresAt) {
  await query(
    `INSERT INTO magic_tokens (token, email, expires_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (token) DO UPDATE SET
       email = EXCLUDED.email,
       expires_at = EXCLUDED.expires_at,
       used = false`,
    [token, email, expiresAt]
  );
}

async function findToken(token) {
  const result = await query("SELECT * FROM magic_tokens WHERE token = $1", [token]);
  return result.rows[0] || null;
}

async function useToken(token) {
  await query("UPDATE magic_tokens SET used = true WHERE token = $1", [token]);
}

async function deleteToken(token) {
  await query("DELETE FROM magic_tokens WHERE token = $1", [token]);
}

module.exports = {
  createUser,
  findUser,
  getAllUsers,
  updateUser,
  deleteUser,
  saveOTP,
  findOTP,
  deleteOTP,
  saveToken,
  findToken,
  useToken,
  deleteToken
};
