const multer = require('multer');

const addImages = multer().array('images'); //take in file uploads in the form-data

module.exports = addImages;