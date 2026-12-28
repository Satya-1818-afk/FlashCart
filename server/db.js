import "dotenv/config"; //loads environment variables from the .env file into process.env.
import { MongoClient } from "mongodb";
const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/flashcart_learning";
export const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
export const db = client.db();
export const state = db.collection("state");
export const users = db.collection("users");
export const inbox = db.collection("inbox");
export async function connectDB() {
    await client.connect();
    await db.command({ ping: 1 });//check for connection
    console.log("MongoDB connected:", db.databaseName);
}