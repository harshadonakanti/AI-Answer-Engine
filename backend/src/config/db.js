import mongoose from "mongoose";
import "dotenv/config";

const connectToDb = async () => {
   await mongoose.connect(process.env.MONGO_URI);
   console.log("db is connected");
   
};

export default connectToDb;