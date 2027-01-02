import { state } from "./db.js";
export function productRoutes(app) {
    app.get("/api/products", async (req, res) => {
        const store = await state.findOne({ _id: "store" }, { projection: { products: 1 } });
        res.json(store.products);
    });
    app.get("/api/products/:sku", async (req, res) => {
        const store = await state.findOne({ _id: "store" }, { projection: { products: 1 } });
        const product = store.products.find(p => p.sku === req.params.sku);
        if (!product) return res.status(404).json({ error: "Product not found" });
        res.json(product);
    });
    app.get("/api/categories", async (req, res) => {
        const store = await state.findOne({ _id: "store" }, { projection: { products: 1 } });
        res.json([...new Set(store.products.map(p => p.category))]);
    });
}