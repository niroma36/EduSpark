
const http = require("http");
const db = require("./database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const PORT = 5000;

// Temporary development secret.
// We will move this into a .env file later.
const JWT_SECRET =
    process.env.JWT_SECRET || "eduspark-development-secret-change-later";

function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
}

function readRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;

            if (body.length > 1000000) {
                reject(new Error("Request body too large"));
                req.destroy();
            }
        });

        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error("Invalid JSON data"));
            }
        });

        req.on("error", reject);
    });
}

const server = http.createServer(async (req, res) => {
    const allowedOrigins = [
        "http://localhost:5173",
        "http://localhost:5174"
    ];

    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }

    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization"
    );

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

    // Test database connection
    if (req.url === "/api/test" && req.method === "GET") {
        try {
            await db.query("SELECT 1");

            return sendJson(res, 200, {
                success: true,
                message: "EduSpark backend and MySQL connected successfully!"
            });
        } catch (error) {
            console.error(error);

            return sendJson(res, 500, {
                success: false,
                message: "Database connection failed"
            });
        }
    }

    // Student registration
    if (req.url === "/api/register" && req.method === "POST") {
        try {
            const { name, email, password } = await readRequestBody(req);

            if (
                typeof name !== "string" ||
                typeof email !== "string" ||
                typeof password !== "string"
            ) {
                return sendJson(res, 400, {
                    success: false,
                    message: "Please provide valid registration details."
                });
            }

            const studentName = name.trim();
            const studentEmail = email.trim().toLowerCase();

            if (!studentName || !studentEmail || !password) {
                return sendJson(res, 400, {
                    success: false,
                    message: "All fields are required."
                });
            }

            if (studentName.length > 100 || studentEmail.length > 150) {
                return sendJson(res, 400, {
                    success: false,
                    message: "Name or email is too long."
                });
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
                return sendJson(res, 400, {
                    success: false,
                    message: "Please enter a valid email address."
                });
            }

            if (
                password.length < 8 ||
                Buffer.byteLength(password, "utf8") > 72
            ) {
                return sendJson(res, 400, {
                    success: false,
                    message: "Password must be at least 8 characters and no more than 72 bytes."
                });
            }

            const [existingUsers] = await db.execute(
                "SELECT id FROM users WHERE email = ?",
                [studentEmail]
            );

            if (existingUsers.length > 0) {
                return sendJson(res, 409, {
                    success: false,
                    message: "This email is already registered."
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const [result] = await db.execute(
                "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                [studentName, studentEmail, hashedPassword]
            );

            return sendJson(res, 201, {
                success: true,
                message: "Registration successful! Welcome to EduSpark.",
                user: {
                    id: result.insertId,
                    name: studentName,
                    email: studentEmail
                }
            });

        } catch (error) {
            console.error("Registration error:", error);

            if (error.code === "ER_DUP_ENTRY") {
                return sendJson(res, 409, {
                    success: false,
                    message: "This email is already registered."
                });
            }

            return sendJson(res, 500, {
                success: false,
                message: "Something went wrong during registration."
            });
        }
    }

    // Student login
    if (req.url === "/api/login" && req.method === "POST") {
        try {
            const { email, password } = await readRequestBody(req);

            if (
                typeof email !== "string" ||
                typeof password !== "string" ||
                !email.trim() ||
                !password
            ) {
                return sendJson(res, 400, {
                    success: false,
                    message: "Email and password are required."
                });
            }

            const studentEmail = email.trim().toLowerCase();

            // Find the registered student
            const [users] = await db.execute(
                "SELECT id, name, email, password FROM users WHERE email = ?",
                [studentEmail]
            );

            if (users.length === 0) {
                return sendJson(res, 401, {
                    success: false,
                    message: "Invalid email or password."
                });
            }

            const student = users[0];

            // Compare entered password with stored hash
            const passwordMatches = await bcrypt.compare(
                password,
                student.password
            );

            if (!passwordMatches) {
                return sendJson(res, 401, {
                    success: false,
                    message: "Invalid email or password."
                });
            }

            // Create authentication token
            const token = jwt.sign(
                {
                    id: student.id,
                    email: student.email
                },
                JWT_SECRET,
                {
                    expiresIn: "1d"
                }
            );

            return sendJson(res, 200, {
                success: true,
                message: "Login successful! Welcome back.",
                token: token,
                user: {
                    id: student.id,
                    name: student.name,
                    email: student.email
                }
            });

        } catch (error) {
            console.error("Login error:", error);

            return sendJson(res, 500, {
                success: false,
                message: "Something went wrong during login."
            });
        }
    }

    return sendJson(res, 404, {
        success: false,
        message: "Route not found"
    });
});

server.listen(PORT, () => {
    console.log("================================");
    console.log("EduSpark Backend Started!");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("Registration API: /api/register");
    console.log("Login API: /api/login");
    console.log("================================");
});
