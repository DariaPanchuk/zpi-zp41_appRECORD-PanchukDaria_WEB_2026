import express from "express";
import axios from "axios";

const app = express();
const port = 3000;

app.use(express.static("public"));

app.get("/", async (req, res) => {
  try {
    const result = await axios.get("https://dummyjson.com/quotes/random");
    res.render("28.ejs", {
      secret: result.data.quote,
      user: result.data.author,
    });
  } catch (error) {
    console.error(error.response ? error.response.data : error.message);
    res.status(500).send(error.message);
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
