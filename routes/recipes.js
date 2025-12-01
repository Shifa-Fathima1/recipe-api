const express = require("express");
const router = express.Router();
const fs = require("fs");

const FILE = "./data/recipes.json";

function loadRecipes() {
    try {
        return JSON.parse(fs.readFileSync(FILE));
    } catch (err) {
        return [];
    }
}

function saveRecipes(recipes) {
    fs.writeFileSync(FILE, JSON.stringify(recipes, null, 2));
}

// -----------------------------
// POST: Add a new recipe
// -----------------------------
router.post("/", (req, res) => {
    const { title, ingredients, instructions, cookTime, tags, difficulty, user } = req.body;

    if (!title || !ingredients || !instructions || !user) {
        return res.status(400).json({ message: "Title, ingredients, instructions, and user are required" });
    }

    const recipes = loadRecipes();

    // Duplicate check: same title + same user
    const exists = recipes.find(
        r => r.title.toLowerCase() === title.toLowerCase() && r.user === user
    );
    if (exists) {
        return res.status(400).json({ message: "Recipe with same title already exists for this user" });
    }

    const newRecipe = {
        id: Date.now(),
        title,
        ingredients,
        instructions,
        cookTime,
        tags: tags || [],
        difficulty: difficulty || "medium",
        user,
        createdAt: new Date()
    };

    recipes.push(newRecipe);
    saveRecipes(recipes);

    res.status(201).json({ message: "Recipe added", recipe: newRecipe });
});

// -----------------------------
// GET: All recipes
// -----------------------------
router.get("/", (req, res) => {
    try {
        const recipes = loadRecipes();
        res.json(recipes);
    } catch (err) {
        res.status(500).json({ message: "Failed to load recipes" });
    }
});

// -----------------------------
// PUT: Update recipe
// -----------------------------
router.put("/:id", (req, res) => {
    const { ingredients, instructions, cookTime, tags, difficulty, user } = req.body;

    const recipes = loadRecipes();
    const recipe = recipes.find(r => r.id == req.params.id);

    if (!recipe) {
        return res.status(404).json({ message: "Recipe not found" });
    }

    // Only owner can update
    if (recipe.user !== user) {
        return res.status(403).json({ message: "Not allowed to update this recipe" });
    }

    if (ingredients) recipe.ingredients = ingredients;
    if (instructions) recipe.instructions = instructions;
    if (cookTime) recipe.cookTime = cookTime;
    if (tags) recipe.tags = tags;
    if (difficulty) recipe.difficulty = difficulty;

    saveRecipes(recipes);
    res.json({ message: "Recipe updated", recipe });
});

// -----------------------------
// DELETE: Delete recipe
// -----------------------------
router.delete("/:id", (req, res) => {
    const { user } = req.body;

    let recipes = loadRecipes();
    const recipe = recipes.find(r => r.id == req.params.id);

    if (!recipe) {
        return res.status(404).json({ message: "Recipe not found" });
    }

    // Only owner or admin can delete
    if (recipe.user !== user && user !== "admin") {
        return res.status(403).json({ message: "Not allowed to delete this recipe" });
    }

    recipes = recipes.filter(r => r.id != req.params.id);
    saveRecipes(recipes);

    res.json({ message: "Recipe deleted" });
});

module.exports = router;