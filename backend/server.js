const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const client = new MongoClient(uri);
let collection;

// Connect DB
async function connectDB() {
  await client.connect();
  const db = client.db("calculatorDB");
  collection = db.collection("history");
  console.log("✅ MongoDB connected");
}
connectDB();

// ➤ Add calculation
app.post("/api/calculate", async (req, res) => {
  const { num1, num2, operator } = req.body;
  let result;

  switch (operator) {
    case "+": result = num1 + num2; break;
    case "-": result = num1 - num2; break;
    case "*": result = num1 * num2; break;
    case "/": result = num2 !== 0 ? num1 / num2 : "Error"; break;
    default: result = "Invalid operator";
  }

  const entry = { num1, num2, operator, result, date: new Date() };
  await collection.insertOne(entry);

  res.json(entry);
});

// ➤ Get history
app.get("/api/history", async (req, res) => {
  const history = await collection.find().sort({ date: -1 }).toArray();
  res.json(history);
});

// ➤ Delete history
app.delete("/api/history/:id", async (req, res) => {
  const { id } = req.params;
  await collection.deleteOne({ _id: new ObjectId(id) });
  res.json({ message: "Entry deleted" });
});

// ➤ Update history
app.put("/api/history/:id", async (req, res) => {
  const { id } = req.params;
  const { num1, num2, operator } = req.body;

  let result;
  switch (operator) {
    case "+": result = num1 + num2; break;
    case "-": result = num1 - num2; break;
    case "*": result = num1 * num2; break;
    case "/": result = num2 !== 0 ? num1 / num2 : "Error"; break;
    default: result = "Invalid operator";
  }

  const updated = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { num1, num2, operator, result, date: new Date() } },
    { returnDocument: "after" }
  );

  res.json(updated.value);
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));
