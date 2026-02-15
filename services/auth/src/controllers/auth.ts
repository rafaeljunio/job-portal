import { TryCatch } from "../utils/tryCatch.js";
import ErrorHandler from "../utils/errorHandler.js";
import sql from "../utils/db.js";
import bcrypt from "bcrypt";

export const registerUser = TryCatch(async (req, res, next) => { 
  const { name, email, password, phoneNumber, role, bio } = req.body;

  if (!name || !email || !password || !phoneNumber || !role) {
    throw new ErrorHandler(400, "All fields are required");
  }

  const existingUsers = await sql.query(`SELECT user_id FROM users WHERE email = $1`, [email]);

  if (existingUsers.rows.length > 0) {
    throw new ErrorHandler(409, "User with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  let registeredUser = null;

  if (role === "recruiter") {
    const { rows } = await sql.query(`
      INSERT INTO users (name, email, password, phone_number, role, bio)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, name, email, phone_number, role, bio, created_at`,
      [name, email, hashedPassword, phoneNumber, role, bio]
    );

    registeredUser = rows[0];
  } else if (role === "jobseeker") {
    // const file = req.file;
    
    const { rows } = await sql.query(`
      INSERT INTO users (name, email, password, phone_number, role, bio)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, name, email, phone_number, role, bio, created_at`,
      [name, email, hashedPassword, phoneNumber, role, bio]
    );

    registeredUser = rows[0];
  }

  res.json(email);
})