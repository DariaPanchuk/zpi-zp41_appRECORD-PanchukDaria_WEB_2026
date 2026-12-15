import express from "express";
import session from "express-session";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import morgan from "morgan";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(morgan("dev"));

const DATA_DIR = path.join(__dirname, "data");
const POSTS_FILE = path.join(DATA_DIR, "posts.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");

function readJSON(filePath) {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(filePath, "[]", "utf-8");
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw || "[]");
}

function writeJSON(filePath, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function getNextId(items) {
  return items.length > 0 ? Math.max(...items.map((item) => item.id)) + 1 : 1;
}

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));


app.use(
  "/bootstrap",
  express.static(path.join(__dirname, "node_modules/bootstrap/dist")),
);

app.use(
  session({
    secret: "super-secret-key-change-me",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}

app.get("/register", (req, res) => {
  res.render("register", { error: null });
});

app.get("/posts", requireAuth, (req, res) => {
  const posts = readJSON(POSTS_FILE);
  const myPosts = posts.filter((p) => p.authorId === req.session.user.id);
  res.render("posts", { posts: myPosts });
});

app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const users = readJSON(USERS_FILE);
  const exists = users.find((u) => u.username === username.trim());

  if (exists) {
    return res.render("register", { error: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: getNextId(users),
    username: username.trim(),
    password: hashedPassword,
  };

  users.push(newUser);
  writeJSON(USERS_FILE, users);

  req.session.user = { id: newUser.id, username: newUser.username };
  res.redirect("/");
});

app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const users = readJSON(USERS_FILE);
  const user = users.find((u) => u.username === username.trim());

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.render("login", { error: "Invalid username or password" });
  }

  req.session.user = { id: user.id, username: user.username };
  res.redirect("/");
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});


app.get("/", (req, res) => {
  const posts = readJSON(POSTS_FILE);
  res.render("26", { posts });
});

app.get("/newpost", requireAuth, (req, res) => {
  res.render("newpost");
});

app.post("/newpost", requireAuth, (req, res) => {
  const { title, content } = req.body;
  if (title && content) {
    const posts = readJSON(POSTS_FILE);
    posts.unshift({
      id: getNextId(posts),
      title: title.trim(),
      content: content.trim(),
      date: new Date().toLocaleDateString("uk-UA"),
      authorId: req.session.user.id,
      authorName: req.session.user.username,
    });
    writeJSON(POSTS_FILE, posts);
  }
  res.redirect("/");
});

app.get("/author/:id", (req, res) => {
  const authorId = parseInt(req.params.id);
  const posts = readJSON(POSTS_FILE);
  const authorPosts = posts.filter((p) => p.authorId === authorId);

  if (authorPosts.length === 0) {
    return res.status(404).send("No posts found for this author");
  }

  res.render("26", {
    posts: authorPosts,
    pageTitle: `Posts by ${authorPosts[0].authorName}`,
  });
});

app.get("/posts/:id", (req, res) => {
  const posts = readJSON(POSTS_FILE);
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).send("Post not found");
  res.render("post", { post });
});

app.get("/editpost/:id", requireAuth, (req, res) => {
  const posts = readJSON(POSTS_FILE);
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).send("Post not found");

  if (post.authorId !== req.session.user.id) {
    return res.status(403).send("You don't have permission to edit this post");
  }
  res.render("editpost", { post });
});

app.post("/editpost/:id", requireAuth, (req, res) => {
  const posts = readJSON(POSTS_FILE);
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).send("Post not found");

  if (post.authorId !== req.session.user.id) {
    return res.status(403).send("You don't have permission to edit this post");
  }

  post.title = req.body.title.trim();
  post.content = req.body.content.trim();
  writeJSON(POSTS_FILE, posts);

  res.redirect(`/posts/${post.id}`);
});

app.post("/delete/:id", requireAuth, (req, res) => {
  const posts = readJSON(POSTS_FILE);
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).send("Post not found");

  if (post.authorId !== req.session.user.id) {
    return res.status(403).send("You don't have permission to delete this post");
  }

  const updatedPosts = posts.filter((p) => p.id !== post.id);
  writeJSON(POSTS_FILE, updatedPosts);

  res.redirect("/");
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
