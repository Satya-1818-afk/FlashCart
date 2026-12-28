
import express from "express";
import "dotenv/config";
import { connectDB, state, db } from "./db.js";
await connectDB();
const app = express();
const PORT = process.env.PORT || 4104;
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to FlashCart");
});

app.get("/health", async (req, res) => {
    await db.command({ ping: 1 });
    res.json({
        app: "flashcart",
        ok: true
    });
});

const products = [
    { sku: "wave", title: "Wave Pro", price: 5999, sale: 3699, stock: 8 },
    { sku: "tempo", title: "Tempo One", price: 7499, sale: 4999, stock: 1 }
];
await state.updateOne({ _id: "store" }, { $setOnInsert: { products } }, { upsert: true });
app.get("/api/products", async (req, res) => {
    const store = await state.findOne({ _id: "store" });
    res.json(store.products);
});
app.get("/api/products/:sku", async (req, res) => {
    const store = await state.findOne({ _id: "store" });
    const product = store.products.find(p => p.sku === req.params.sku);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
});
app.listen(PORT, "127.0.0.1", () => console.log(`Server running on port ${PORT}`));