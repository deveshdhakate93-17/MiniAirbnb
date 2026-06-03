// Express import
const express = require("express");
const app = express();
const user = require("./routes/user.js");

app.use(user);

app.get("/", (req,res) => {
    res.send("server is running");
});

app.listen(3000, () => {
    console.log("server is listeining in 3000");
});