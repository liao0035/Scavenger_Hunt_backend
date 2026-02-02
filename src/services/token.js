const jwt = require("jsonwebtoken");

const { UnauthorizedError } = require("../middleware/errors");

const { JWT_SECRET } = process.env;

const sign = (user) =>
  jwt.sign(
    { id: user._id.toString(), name: user.name, avatar: user.avatar },
    JWT_SECRET,
    {
      expiresIn: "30d",
    }
  );

// in here we assign _id into id so we can use id instead of _id in either controller or service
const verify = (token) => {
  try {
    const user = jwt.verify(token, JWT_SECRET);
    return user;
  } catch (err) {
    throw new UnauthorizedError("Unauthenticated");
  }
};

module.exports = {
  sign,
  verify,
};
