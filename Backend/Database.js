
const mysql = require("mysql2/promise");

// MySQL database connection
const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "eduspark",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Export database connection
module.exports = db;
