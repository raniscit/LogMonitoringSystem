// routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const passport = require("../config/passport");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        email,
        password: hashed
    });

    const token = generateToken(user);

    res.json({ user, token });
});

// LOGIN
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json("User not found");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json("Wrong password");

    const token = generateToken(user);

    res.json({ user, token });
});

// GOOGLE LOGIN
router.get("/google",
    passport.authenticate("google", { scope: ["profile"] })
);

router.get("/google/callback",
    passport.authenticate("google", { session: false }),
    (req, res) => {
        const token = generateToken(req.user);
        res.redirect(`http://localhost:3000/oauth-success?token=${token}`);
    }
);

// GITHUB LOGIN
router.get("/github",
    passport.authenticate("github", { scope: ["user:email"] })
);

router.get("/github/callback",
    passport.authenticate("github", { session: false }),
    (req, res) => {
        const token = generateToken(req.user);
        res.redirect(`http://localhost:3000/oauth-success?token=${token}`);
    }
);


// ==========================
module.exports = router;