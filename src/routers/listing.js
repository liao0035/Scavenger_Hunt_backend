const { Router } = require("express");
const multer = require("multer");

const listingController = require("../controllers/listing");
const sanitizeBody = require("../middleware/sanitizeBody");
const validObjectId = require("../middleware/validObjectId");
const addImages = require("../middleware/addImages");
const validateListing = require("../middleware/validateListing");
const isAuthenticated = require("../middleware/isAuthenticated");
const addFormData = multer();

const router = Router();

// Public route: guests can browse the listing list without logging in
router.get("/", listingController.getAll);

// Every route below this line requires a valid token
router.use(isAuthenticated);

router.get("/mine", listingController.getMine);

router.get("/:id", validObjectId, listingController.getById);

router.post("/", addImages, sanitizeBody, listingController.create);
router.put(
  "/:id",
  validObjectId,
  addImages,
  sanitizeBody,
  validateListing(true),
  listingController.replace,
);
router.patch(
  "/:id",
  validObjectId,
  addImages,
  sanitizeBody,
  listingController.update,
);
router.delete("/:id", validObjectId, listingController.deleteOne);

router.post("/:id/interested", validObjectId, listingController.interested);

router.post(
  "/:id/suggest",
  validObjectId,
  addFormData.none(), //to parse form-data that require no file uploads
  sanitizeBody,
  listingController.suggest,
);

router.post("/:id/agree", validObjectId, listingController.agree);

router.post("/:id/disagree", validObjectId, listingController.disagree);

router.post("/:id/reset", validObjectId, listingController.reset);

router.post("/:id/flush", validObjectId, listingController.flush);

module.exports = router;
