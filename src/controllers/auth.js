const tokenService = require("../services/token");

const callback = (req, res, next) => {
  try {
    const { state } = req.query; //pulls state from URL
    const { redirect_url } = state
      ? JSON.parse(Buffer.from(state, "base64").toString())
      : {}; //if state exists, decode it from base63, then parse it. finally, get the redirect_url
    const token = tokenService.sign(req.user); //create JWT token
    if (redirect_url) {
      res.redirect(`${redirect_url}?token=${token}`); //attach token to url
      return;
    }
    res.redirect(`/?token=${token}`); //redirect to home with token
  } catch (err) {
    next(err);
  }
};

module.exports = {
  callback,
};
