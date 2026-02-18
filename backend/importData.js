require("dotenv").config();
const mongoose = require("mongoose");
const fs = require("fs");
const Recipe = require("./models/Recipe");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// Clean numeric values (handle NaN)
const cleanNumber = (value) => {
  if (value === undefined || value === null) return null;
  if (value === "NaN") return null;
  if (isNaN(value)) return null;
  return Number(value);
};

const importData = async () => {
  try {
    const fileData = JSON.parse(
      fs.readFileSync("./recipes.json", "utf-8")
    );

    // 🔥 Strong structure handling
    let rawData;

    if (Array.isArray(fileData)) {
      rawData = fileData;
    } else if (fileData.recipes) {
      rawData = fileData.recipes;
    } else if (fileData.data) {
      rawData = fileData.data;
    } else {
      // handles object with numeric keys
      rawData = Object.values(fileData);
    }

    console.log("Total recipes found in file:", rawData.length);

    // Clear old data
    await Recipe.deleteMany();

    const formattedData = rawData.map((item) => ({
      cuisine: item.cuisine,
      title: item.title,
      rating: cleanNumber(item.rating),
      prep_time: cleanNumber(item.prep_time),
      cook_time: cleanNumber(item.cook_time),
      total_time: cleanNumber(item.total_time),
      description: item.description,
      nutrients: item.nutrients,
      serves: item.serves
    }));

    await Recipe.insertMany(formattedData);

    console.log("Data Imported Successfully ✅");
    process.exit();

  } catch (error) {
    console.error("Import Failed ❌");
    console.error(error);
    process.exit(1);
  }
};

importData();
