import express from "express";
import "dotenv/config";
import { connectDB, state, db } from "./db.js";
import { seed } from "./catalog.js";
import { productRoutes } from "./products.js";
await connectDB();
const app = express();
const PORT = Number(process.env.PORT || 4104);
app.use(express.json());
app.get("/", (req, res) => res.send("Welcome to FlashCart"));
app.get("/health", async (req, res) => {
    await db.command({ ping: 1 });
    res.json({ app: "flashcart", ok: true });
});
await seed();
productRoutes(app);
app.listen(PORT, "127.0.0.1", () => console.log(`Server running on port ${PORT}`));