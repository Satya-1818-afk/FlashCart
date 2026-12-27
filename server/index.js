
import express from "express";
import "dotenv/config";

const app = express();

const PORT = process.env.PORT || 4104;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to FlashCart");
});

app.get("/health", (req, res) => {
    res.json({
        app: "flashcart",
        ok: true
    });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running on port ${PORT}`);
});
