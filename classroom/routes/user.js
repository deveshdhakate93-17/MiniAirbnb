const express = require("express");
const router = express.Router();

// Index-user
router.get("/users", (req, res) => {
    res.send("GET for users");
});

// Show-user
router.get("/users/:id", (req, res) => {
    res.send("GET for users id");
});

// Post-user
router.post("/users", (req, res) => {
    res.send("POST for users");
});

// Delete-user
router.delete("/users/:id", (req, res) => {
    res.send("DELETE for users id");
});

module.exports = router;