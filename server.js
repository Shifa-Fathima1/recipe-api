const express = require("express");
const app = express();

app.use(express.json());

const recipeRouter = require("./routes/recipes");

// Use router
app.use("/recipes", recipeRouter);

// Server start
app.listen(3000, () => {
    console.log("Server running on port 3000");
});