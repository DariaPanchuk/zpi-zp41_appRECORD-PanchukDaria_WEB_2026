import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import "dotenv/config";
import morgan from "morgan";

const db = new pg.Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const app = express();
const port = process.env.PORT;

let capitalsQuiz = [];
let flagsQuiz = [];

async function loadQuizzes() {
  try {
    await db.connect();
    const capitalsRes = await db.query("SELECT * FROM capitals");
    const flagsRes = await db.query("SELECT * FROM flags");
    capitalsQuiz = capitalsRes.rows;
    flagsQuiz = flagsRes.rows;
  } catch (err) {
    console.error("Error executing query", err.stack);
  } finally {
    await db.end();
  }
}

loadQuizzes();

app.use(morgan("dev"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let capitalsScore = 0;
let currentCapital = {};

let flagsScore = 0;
let currentFlag = {};

function nextCapitalQuestion() {
  currentCapital =
    capitalsQuiz[Math.floor(Math.random() * capitalsQuiz.length)];
}

function nextFlagQuestion() {
  currentFlag = flagsQuiz[Math.floor(Math.random() * flagsQuiz.length)];
}

app.get("/", (req, res) => {
  capitalsScore = 0;
  nextCapitalQuestion();
  res.render("capitals.ejs", { question: currentCapital });
});

app.post("/capitals/submit", (req, res) => {
  const answer = req.body.answer.trim();
  let isCorrect = false;
  if (currentCapital.capital.toLowerCase() === answer.toLowerCase()) {
    capitalsScore++;
    isCorrect = true;
  }

  nextCapitalQuestion();
  res.render("capitals.ejs", {
    question: currentCapital,
    wasCorrect: isCorrect,
    totalScore: capitalsScore,
  });
});

app.get("/flags", (req, res) => {
  flagsScore = 0;
  nextFlagQuestion();
  res.render("flags.ejs", { question: currentFlag });
});

app.post("/flags/submit", (req, res) => {
  const answer = req.body.answer.trim();
  let isCorrect = false;
  if (currentFlag.name.toLowerCase() === answer.toLowerCase()) {
    flagsScore++;
    isCorrect = true;
  }

  nextFlagQuestion();
  res.render("flags.ejs", {
    question: currentFlag,
    wasCorrect: isCorrect,
    totalScore: flagsScore,
  });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

