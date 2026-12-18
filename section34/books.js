import "dotenv/config";
import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = process.env.PORT;

const db = new pg.Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/", async (req, res) => {
  const sort = req.query.sort || "recency";
  const orderBy =
    sort === "rating"
      ? "rating DESC, date_read DESC"
      : "date_read DESC, id DESC";

  try {
    const result = await db.query(
      `SELECT 
        id, title, author, isbn, rating, review,
        TO_CHAR(date_read, 'DD.MM.YYYY') AS date_formatted,
        TO_CHAR(date_read, 'YYYY-MM-DD') AS date_raw
        FROM books
        ORDER BY ${orderBy}`,
    );

    res.render("index.ejs", {
      books: result.rows,
      currentSort: sort,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

app.post("/add", async (req, res) => {
  const { title, author, isbn, rating, review, date_read } = req.body;
  const cleanIsbn = isbn.replace(/[^0-9X]/gi, "");

  try {
    await db.query(
      `INSERT INTO books (title, author, isbn, rating, review, date_read)
      VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        title.trim(),
        author.trim(),
        cleanIsbn,
        rating,
        review.trim(),
        date_read || new Date(),
      ],
    );
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.redirect("/");
  }
});

app.post("/edit", async (req, res) => {
  const { id, rating, review, date_read } = req.body;
  try {
    await db.query(
      `UPDATE books SET rating = $1, review = $2, date_read = $3 WHERE id = $4`,
      [rating, review.trim(), date_read, id],
    );
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.redirect("/");
  }
});

app.post("/delete", async (req, res) => {
  const { id } = req.body;
  try {
    await db.query("DELETE FROM books WHERE id = $1", [id]);
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.redirect("/");
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
