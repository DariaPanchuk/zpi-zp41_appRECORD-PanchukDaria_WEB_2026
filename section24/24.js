import express from "express";
import bodyParser from "body-parser";
import morgan from "morgan";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const port = 3000;

morgan.token("body", (req) => JSON.stringify(req.body || {}));
app.use(morgan(":method :url :status - :body"));

let userIsAuthorised = false;

app.use(bodyParser.urlencoded({ extended: true }));

function passwordCheck(req, res, next) {
  const password = req.body["password"];
  if (password === "node") {
    userIsAuthorised = true;
  } else {
    userIsAuthorised = false;
  }
  next();
}

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/secrets.html");
});

app.post("/check", passwordCheck, (req, res) => {
  if (userIsAuthorised) {
    res.sendFile(__dirname + "/secret.html");
  } else {
    res.status(401).send(`
      <h1>Неправильний пароль!</h1>
      <a href="/"><button>Спробувати ще раз</button></a>
    `);
  }
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
