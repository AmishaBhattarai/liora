/**
 * Usage:  node scripts/set-admin-password.js yourNewPassword
 *
 * Prints a bcrypt hash to paste into backend/.env as ADMIN_PASSWORD_HASH.
 */
const bcrypt = require("bcryptjs");

const password = process.argv[2];

if (!password) {
  console.log("Usage: node scripts/set-admin-password.js <password>");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
console.log("\nAdd this line to backend/.env :\n");
console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
