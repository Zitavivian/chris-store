const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Enable secure TLS for TiDB Cloud when DB_SSL=true.
if (process.env.DB_SSL === 'true') {
  dbConfig.ssl = {
    ca: fs.readFileSync(
      path.join(__dirname, '..', 'certs', 'isrgrootx1.pem')
    ),
    rejectUnauthorized: true
  };
}

const db = mysql.createPool(dbConfig);

db.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    return;
  }

  console.log('CHRIS-STORE database connected successfully!');
  connection.release();
});

module.exports = db;