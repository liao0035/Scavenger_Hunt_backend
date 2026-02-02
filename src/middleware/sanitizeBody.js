const xss = require('xss');

const sanitize = (str) =>
  xss(str, {
    whiteList: [], // empty, means filter out all tags
    stripIgnoreTag: true, // filter out all HTML not in the whitelist
    stripIgnoreTagBody: ['script'],
    // the script tag is a special case, we need
    // to filter out its content
  });

// Recursive function 
const checkType = (value) => {
  // if value is an array, map through it and call checkType
  if (Array.isArray(value)) {
    return value.map(checkType);
  }
  // if value is an object, call stripTags
  if (value instanceof Object) {
    return stripTags(value);
  }
  // if value is string, pass the value into the sanitize function
  if (typeof value === 'string') {
    return sanitize(value);
  }
  return value;
};

const stripTags = (body) => {
  // destructure
  const { ...attributes } = body;

  for (const key in attributes) {
    // loop through each key, and pass in each value to checkType
    attributes[key] = checkType(attributes[key]);
  }
  return attributes; //return process attributes object
};

const sanitizeBody = (req, _res, next) => {
  const { id, _id, ...attributes } = req.body;
  // takes the object properties passed into the request body (except for id and _id)
  // and passes it into stripTags
  req.sanitizedBody = stripTags(attributes);

  next();
};

module.exports = sanitizeBody;
