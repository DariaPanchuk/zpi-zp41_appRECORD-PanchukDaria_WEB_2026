import express from "express";
import axios from "axios";

const app = express();
const port = 3000;

app.set("view engine", "ejs");

app.get("/", async (req, res) => {
  const { author = "", subject = "" } = req.query;
  const currentPage = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 12;

  if (!author.trim() && !subject.trim()) {
    return res.render("29", {
      books: null,
      author,
      subject,
      error: null,
      currentPage: 1,
      totalPages: 0,
      numFound: 0,
    });
  }

  try {
    const params = {
      limit,
      page: currentPage,
      fields: "key,title,author_name,first_publish_year,cover_i",
    };

    if (author.trim()) params.author = author.trim();
    if (subject.trim()) params.subject = subject.trim();

    const response = await axios.get("https://openlibrary.org/search.json", {
      params,
      headers: { "User-Agent": "BookFinderStudentProject/1.0" },
    });

    const numFound = response.data.numFound || 0;
    const totalPages = Math.ceil(numFound / limit);

    res.render("29", {
      books: response.data.docs,
      author,
      subject,
      error: null,
      currentPage,
      totalPages,
      numFound,
    });
  } catch (err) {
    console.error(err.message);
    res.render("29", {
      books: [],
      author,
      subject,
      error: "Cannot fetch books at the moment. Please try again later.",
      currentPage: 1,
      totalPages: 0,
      numFound: 0,
    });
  }
});

app.listen(port, () => {
  console.log(`Server running on port: ${port}`);
});
