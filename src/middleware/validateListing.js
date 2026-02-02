const { BadRequestError } = require("./errors");

// for replace method
const validateListing = (requireAll) => (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    throw new BadRequestError("Your body is empty.");
  }

  const { title, description } = req.body;

  if (!title || !description || !req.files) {
    throw new BadRequestError("You are missing required fields");
  }

  const errors = [];

  if (requireAll && !title) errors.push("Title is required");
  if (requireAll && !description) errors.push("Description is required");
  if (requireAll && !req.files) errors.push("Image is required");

  if (errors.length) {
    //if errors array is not empty, we respond with a status 400
    // and display the errors
    res.status(400).json({
      errors,
    });
    return;
  }
  next();
};

module.exports = validateListing;
