const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  await mongoose.connect(MONGO_URL);
}

main()
  .then(async () => {
    console.log("MongoDB connected");

    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({...obj, owner: '6a1702a852fbeb99bbac4bb0'}));
    await Listing.insertMany(initData.data);

    console.log("Data was initialized");
    mongoose.connection.close(); // optional but good practice
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err);
  });
