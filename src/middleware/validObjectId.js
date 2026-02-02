const { isValidObjectId } = require('mongoose');
const { BadRequestError } = require('./errors');

// checks that the id in req.params is a valid mongoose object id
const validObjectId = (req, _, next) => {
  if (!isValidObjectId(req.params.id)) {
    throw new BadRequestError('Invalid id');
  }
  next();
};

module.exports = validObjectId;