import mongoose from "mongoose";
import config from "./config.js";


const dbConnect = async () => {
    try {
        await mongoose.connect(config.databaseUrl);
        console.log("Connected to MongoDB");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        throw error;
    }
}

export default dbConnect;