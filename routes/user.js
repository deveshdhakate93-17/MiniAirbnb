const express = require("express");
const router = express.Router();
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");

const userController = require("../controllers/users.js");

// ================= SIGNUP ROUTES =================
router
.route("/signup")
.get( userController.renderSignupForm )
.post( wrapAsync(userController.signup ));

// ================= LOGIN ROUTES =================

router
.route("/login")
.get( userController.renderLoginForm )
.post( saveRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",         // ✅ on wrong password → back to login
        failureFlash: true,                // ✅ auto flash error message
    }),  userController.login
    
);


// ================= LOGOUT ROUTE =================

router.get("/logout", userController.logout);

module.exports = router;