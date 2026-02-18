const Recipe = require("../models/Recipe");

const getRecipes = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 15;
    const search = req.query.search || "";
    const cuisine = req.query.cuisine || "";
    const rating = req.query.rating || "";

    const query = {};

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    if (cuisine) {
      query.cuisine = cuisine;
    }

    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    const total = await Recipe.countDocuments(query);

    const recipes = await Recipe.find(query)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      page,
      limit,
      total,
      data: recipes,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { getRecipes };
