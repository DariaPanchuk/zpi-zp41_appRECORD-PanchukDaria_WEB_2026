import "dotenv/config";
import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import session from "express-session";
import bcrypt from "bcrypt";
import morgan from "morgan";

const app = express();
const port = process.env.PORT;
const saltRounds = 10;

const db = new pg.Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});
db.connect();

app.use(morgan("dev"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "super-secret-key",
    resave: false,
    saveUninitialized: false,
  }),
);

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/login");
  }
  next();
}

app.get("/login", (req, res) => {
  res.render("auth.ejs", { mode: "login", error: null });
});

app.get("/register", (req, res) => {
  res.render("auth.ejs", { mode: "register", error: null });
});

app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const result = await db.query(
      "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username",
      [username.trim(), hashedPassword],
    );
    req.session.userId = result.rows[0].id;
    req.session.username = result.rows[0].username;
    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.render("auth.ejs", {
      mode: "register",
      error: "User with that username already exists.",
    });
  }
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await db.query("SELECT * FROM users WHERE username = $1", [
      username.trim(),
    ]);
    if (result.rows.length === 0) {
      return res.render("auth.ejs", {
        mode: "login",
        error: "Invalid username or password.",
      });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("auth.ejs", {
        mode: "login",
        error: "Invalid username or password.",
      });
    }

    req.session.userId = user.id;
    req.session.username = user.username;
    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.render("auth.ejs", { mode: "login", error: "Server error." });
  }
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

app.get("/", requireAuth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        id, 
        title, 
        TO_CHAR(created_at, 'DD.MM.YYYY') AS created_at,
        TO_CHAR(deadline, 'DD.MM.YYYY') AS deadline_formatted,
        TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline_raw
        FROM items 
        WHERE user_id = $1 
        ORDER BY id ASC`,
      [req.session.userId],
    );

    res.render("index.ejs", {
      listTitle: `List: ${req.session.username}`,
      listItems: result.rows,
    });
  } catch (err) {
    console.log(err);
  }
});

app.post("/add", requireAuth, async (req, res) => {
  const item = req.body.newItem;
  const deadline = req.body.deadline || null;

  try {
    await db.query(
      "INSERT INTO items (title, deadline, user_id) VALUES ($1, $2, $3)",
      [item, deadline, req.session.userId],
    );
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});

app.post("/edit", requireAuth, async (req, res) => {
  const item = req.body.updatedItemTitle;
  const deadline = req.body.updatedItemDeadline || null;
  const id = req.body.updatedItemId;

  try {
    await db.query(
      "UPDATE items SET title = $1, deadline = $2 WHERE id = $3 AND user_id = $4",
      [item, deadline, id, req.session.userId],
    );
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});

app.post("/delete", requireAuth, async (req, res) => {
  const id = req.body.deleteItemId;
  try {
    await db.query("DELETE FROM items WHERE id = $1 AND user_id = $2", [
      id,
      req.session.userId,
    ]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
