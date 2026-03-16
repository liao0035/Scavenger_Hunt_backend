const { Router } = require("express");
const passport = require("passport");

const authController = require("../controllers/auth");

const authRouter = Router();
require("../util/passport");

authRouter.get("/google", (req, res, next) => {
  // const redirect_url = "w2025-final-frontend.vercel.app/"; //change to vercel frontend url
  const { redirect_url } = req.query;
  let state;
  if (redirect_url) {
    state = Buffer.from(JSON.stringify({ redirect_url })).toString("base64");
  }

  passport.authenticate("google", {
    scope: ["profile", "email"],
    state,
    prompt: "select_account",
  })(req, res, next);
});

authRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    scope: ["profile"],
    failureRedirect: "/login",
    session: false,
  }),
  authController.callback,
);

module.exports = authRouter;
