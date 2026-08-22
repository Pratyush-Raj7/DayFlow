const bcrypt = require("bcryptjs");
const db = require("./database");

async function reset() {
    const email = "employee@dayflow.com";
    const password = "Test1234!";

    const user = db.prepare(`
        SELECT id, email, role
        FROM users
        WHERE LOWER(email) = LOWER(?)
    `).get(email);

    if (!user) {
        console.log("Employee account does not exist.");
        process.exit(1);
    }

    const hashedPassword =
        await bcrypt.hash(password, 10);

    db.prepare(`
        UPDATE users
        SET
            password = ?,
            must_change_password = 0
        WHERE id = ?
    `).run(
        hashedPassword,
        user.id
    );

    console.log("================================");
    console.log("Password reset successfully");
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("Role:", user.role);
    console.log("================================");

    process.exit(0);
}

reset();