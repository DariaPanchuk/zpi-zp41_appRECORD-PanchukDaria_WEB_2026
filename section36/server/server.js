import "dotenv/config";
import express from "express";
import pg from "pg";
import cors from "cors";
import bcrypt from "bcrypt";
import session from "express-session";

const { Pool } = pg;
const app = express();
const PORT = process.env.PORT;
const SALT_ROUNDS = 10;

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

const pool = new Pool({
  host: process.env.PG_HOST,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE,
  port: Number(process.env.PG_PORT),
});

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Auth required" });
  }
  next();
}

app.get("/api/me", (req, res) => {
  if (!req.session.userId) {
    return res.json({ user: null });
  }
  res.json({
    user: { id: req.session.userId, username: req.session.username },
  });
});

app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username?.trim() || !password || password.length < 4) {
    return res
      .status(400)
      .json({ error: "Invalid username or password" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await pool.query(
      "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username",
      [username.trim(), hashedPassword],
    );

    const user = result.rows[0];
    req.session.userId = user.id;
    req.session.username = user.username;

    res.status(201).json({ user });
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(409)
        .json({ error: "User with such username already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Registration error" });
  }
});

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username?.trim() || !password) {
    return res.status(400).json({ error: "Invalid username or password" });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE username = $1", [
      username.trim(),
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({ user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login error" });
  }
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ success: true });
  });
});

// --- НОТАТКИ ---

app.get("/api/notes", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM notes WHERE user_id = $1 ORDER BY pinned DESC, created_at DESC, id DESC",
      [req.session.userId],
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error fetching notes" });
  }
});

app.post("/api/notes", requireAuth, async (req, res) => {
  const { title = "", content = "", color = "#ffffff" } = req.body;
  if (!title.trim() && !content.trim()) {
    return res.status(400).json({ error: "Note cannot be empty" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO notes (user_id, title, content, color) VALUES ($1, $2, $3, $4) RETURNING *",
      [req.session.userId, title.trim(), content.trim(), color],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error creating note" });
  }
});

app.put("/api/notes/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const {
    title = "",
    content = "",
    color = "#ffffff",
    pinned = false,
  } = req.body;

  try {
    const result = await pool.query(
      "UPDATE notes SET title = $1, content = $2, color = $3, pinned = $4 WHERE id = $5 AND user_id = $6 RETURNING *",
      [
        title.trim(),
        content.trim(),
        color,
        Boolean(pinned),
        id,
        req.session.userId,
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error updating note" });
  }
});

app.delete("/api/notes/:id", requireAuth, async (req, res) => {
  try {
    await pool.query("DELETE FROM notes WHERE id = $1 AND user_id = $2", [
      req.params.id,
      req.session.userId,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error deleting note" });
  }
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
