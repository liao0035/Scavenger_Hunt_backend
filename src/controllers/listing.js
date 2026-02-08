const { BadRequestError } = require("../middleware/errors");
const listingService = require("../services/listing");

/* CREATE: create a new listing */
const create = async (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      throw new BadRequestError("Your body is empty.");
    }
    const { title, description, location } = req.sanitizedBody;
    const newListing = await listingService.create(
      {
        title,
        description,
        location: JSON.parse(location),
        owner: req.user.id,
        status: "AVAILABLE",
      },
      req.files,
      // req.user.id
    );

    res.status(201).json({
      data: newListing,
    });
  } catch (error) {
    console.error("--- Google Cloud Upload Error ---");
    console.log(JSON.stringify(error, null, 2));
    console.log(error.message);
    console.error("---------------------------------");
    next(error);
  }
};

/* GET ALL: gets all the listing (from all users)
+ searches based on query string if query is passed in */
const getAll = async (req, res, next) => {
  try {
    // const searchQuery = req.query.q;
    const listings = await listingService.getAll(req.query);

    res.status(200).json({
      data: listings,
    });
  } catch (error) {
    next(error);
  }
};

/* GET BY ID: gets a listing by their id */
const getById = async (req, res, next) => {
  try {
    const listing = await listingService.getById(req.params.id, req.user.id);

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

/* GET MINEE: gets all owner's listing */
const getMine = async (req, res, next) => {
  try {
    const listing = await listingService.getMine(req.user.id);

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

/* REPLACE: replaces all fields of the listing */
const replace = async (req, res, next) => {
  try {
    const { title, description, location } = req.sanitizedBody;

    const foundListing = await listingService.replace(
      req.params.id,
      req.user.id,
      {
        title,
        description,
        location: JSON.parse(location),
      },
      req.files,
    );

    res.status(200).json({
      data: foundListing,
    });
  } catch (error) {
    next(error);
  }
};

/* UPDATE: updates specific fields of the listing */
const update = async (req, res, next) => {
  try {
    const foundListing = await listingService.update(
      req.params.id,
      req.user.id,
      req.sanitizedBody,
      req.files,
    );

    res.status(200).json({
      data: foundListing,
    });
  } catch (error) {
    next(error);
  }
};

/* DELETE ONE: deleted one listing (by id) */
const deleteOne = async (req, res, next) => {
  try {
    const flushedListing = await listingService.deleteOne(
      req.params.id,
      req.user.id,
    );
    res.status(200).json({
      data: flushedListing,
    });
  } catch (error) {
    next(error);
  }
};

/***********  BUYER & SELLER FLOW *************/

/* INTERESTED: initiated by the buyer 
- lets seller know they are interested
- sets listing status to INTERESTED */
const interested = async (req, res, next) => {
  try {
    const listing = await listingService.interested(req.params.id, req.user.id);

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

/* SUGGEST: initiated by the seller 
- adds address + suggests a date & time
- sets listing status to SCHEDULED */
const suggest = async (req, res, next) => {
  try {
    const { address, date, time } = req.sanitizedBody;
    const listing = await listingService.suggest(req.params.id, req.user.id, {
      address,
      date: new Date(date),
      time,
    });

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

/* AGREE: initiated by the buyer 
- agrees to the seller's suggestion
- sets listing status to AGREED */
const agree = async (req, res, next) => {
  try {
    const listing = await listingService.agree(req.params.id, req.user.id);

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

/* DISAGREE: initiated by the buyer 
- disagrees to the seller's suggestion
- sets listing status back to INTERESTED */
const disagree = async (req, res, next) => {
  try {
    const listing = await listingService.disagree(req.params.id, req.user.id);

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

/* RESET: initiated by either buyer or seller
- sets listing status back to AVAILABLE */
const reset = async (req, res, next) => {
  try {
    const listing = await listingService.reset(req.params.id, req.user.id);

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

/* FLUSH: initiated by the seller
- sets listing status to FLUSHED */
const flush = async (req, res, next) => {
  try {
    const listing = await listingService.flush(req.params.id, req.user.id);

    res.status(200).json({
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getAll,
  getById,
  getMine,
  replace,
  update,
  deleteOne,
  interested,
  suggest,
  agree,
  disagree,
  reset,
  flush,
};
