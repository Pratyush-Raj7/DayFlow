const db = require("./database");

console.log("Checking database tables...");

const tables = db
    .prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        ORDER BY name
    `)
    .all();

console.log("Tables in database:");

tables.forEach((table) => {
    console.log("-", table.name);
});