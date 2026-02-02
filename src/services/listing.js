const {
  NotFoundError,
  ForbiddenError,
  BadRequestError,
} = require("../middleware/errors");
const Listing = require("../models/Listing");
const imageService = require("./images");

const create = async (body, files) => {
  console.log("this is the owner", body.owner);
  const urls = await imageService.uploadMany(files);
  const newListing = new Listing({
    ...body,
    images: urls,
  });
  await newListing.save();
  return newListing;
};

const getAll = async (reqQuery) => {
  const searchQuery = reqQuery.q;
  const distance = reqQuery.distance;
  const show_taken = reqQuery.show_taken;
  const coordinates = [reqQuery.lat, reqQuery.long];
  let filter;

  if (show_taken) {
    filter = { status: { $ne: "FLUSHED" } };
  } else {
    filter = { status: "AVAILABLE" };
  }

  if (distance && coordinates[0] && coordinates[1]) {
    filter.location = {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [parseFloat(coordinates[1]), parseFloat(coordinates[0])],
        },
        $minDistance: 0,
        $maxDistance: parseFloat(distance),
      },
    };
  }

  if (searchQuery) {
    filter.$or = [
      { title: { $regex: searchQuery, $options: "i" } },
      { description: { $regex: searchQuery, $options: "i" } },
    ];
  }

  const allListing = await Listing.find(filter)
    .populate("owner")
    .select("-location")
    .select("-suggestion")
    .select("-buyer");

  return allListing;
};

const getById = async (listingId, userId) => {
  let listing = await Listing.findById(listingId)
    .populate("buyer", "-googleId")
    .populate("owner", "-googleId")
    .lean();

  if (!listing)
    throw new NotFoundError(`listing with id ${listingId} not found.`);

  const isBuyer = listing.buyer && listing.buyer._id.toString() === userId;
  const isSeller = listing.owner._id.toString() === userId;

  if (!isBuyer && !isSeller) {
    listing = await Listing.findById(listingId)
      .select("-buyer -location -suggestion")
      .populate("owner", "-googleId")
      .lean();
  }

  return listing;
};

const getMine = async (userId) => {
  const listing = await Listing.find({
    $or: [{ owner: userId }, { buyer: userId }],
  })
    .populate("buyer", "-googleId")
    .populate("owner", "-googleId")
    .lean();

  return listing;
};

const replace = async (listingId, userId, body, files) => {
  const foundListing = await Listing.findById(listingId).lean();

  if (!foundListing)
    throw new NotFoundError(`Listing with id ${listingId} not found.`);
  if (foundListing.owner._id.toString() !== userId)
    throw new ForbiddenError("This is not your listing!");

  const urls = await imageService.uploadMany(files);
  const updatedListing = await Listing.findByIdAndUpdate(
    listingId,
    { ...body, images: urls },
    { runValidators: true, new: true },
  );

  return updatedListing;
};

const update = async (listingId, userId, body, files) => {
  const foundListing = await Listing.findById(listingId).lean();

  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found.`);
  if (foundListing.owner.toString() !== userId)
    throw new ForbiddenError("This is not your listing!");

  if (Array.isArray(files) && files.length) {
    body.images = await imageService.uploadMany(files);
  }

  const updatedListing = await Listing.findByIdAndUpdate(listingId, body, {
    runValidators: true,
    new: true,
  }).populate("owner");

  return updatedListing;
};

const deleteOne = async (listingId, userId) => {
  const foundListing = await Listing.findById(listingId).lean();

  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found`);
  if (foundListing.owner._id.toString() !== userId)
    throw new ForbiddenError("This is not your listing!!");

  await Listing.deleteOne({ _id: listingId });
  return foundListing;
};

/* BUYER & USER FLOW */
const interested = async (listingId, buyerId) => {
  const foundListing = await Listing.findById(listingId).populate("owner");

  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found`);
  if (foundListing.status !== "AVAILABLE")
    throw new BadRequestError("This listing is not available.");

  if (foundListing.owner._id.toString() == buyerId)
    throw new ForbiddenError(
      "This is your listing! You cannot buy your own listing.",
    );

  foundListing.status = "INTERESTED";
  foundListing.buyer = buyerId;
  await foundListing.save();
  const foundListingAfterSave = await Listing.findById(listingId)
    .populate("owner")
    .populate("buyer");
  return foundListingAfterSave;
};

const suggest = async (listingId, ownerId, body) => {
  const foundListing =
    await Listing.findById(listingId).populate("owner buyer");

  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found`);
  if (foundListing.status !== "INTERESTED")
    throw new BadRequestError("This listing is not available for this action");
  if (foundListing.owner._id.toString() !== ownerId)
    throw new ForbiddenError(
      "You can only make suggestions for your own listing!",
    );

  foundListing.status = "SCHEDULED";
  foundListing.suggestion = body;

  await foundListing.save();

  return foundListing;
};

const agree = async (listingId, buyerId) => {
  const foundListing = await Listing.findById(listingId)
    .populate("owner")
    .populate("buyer");

  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found`);
  if (foundListing.status !== "SCHEDULED")
    throw new BadRequestError("This listing is not available for this action");
  if (foundListing.owner._id.toString() == buyerId)
    throw new ForbiddenError("This is your listing.");
  if (foundListing.buyer._id.toString() !== buyerId)
    throw new ForbiddenError("This is not for you.");

  foundListing.status = "AGREED";
  await foundListing.save();
  return foundListing;
};

const disagree = async (listingId, buyerId) => {
  const foundListing = await Listing.findById(listingId)
    .populate("owner")
    .populate("buyer");

  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found`);
  if (foundListing.status !== "SCHEDULED")
    throw new BadRequestError("This listing is not available for this action");
  if (foundListing.owner._id.toString() === buyerId)
    throw new ForbiddenError("This is your listing.");
  if (foundListing.buyer._id.toString() !== buyerId)
    throw new ForbiddenError("This is not for you.");

  foundListing.status = "INTERESTED";
  foundListing.suggestion = null;
  await foundListing.save();
  return foundListing;
};

const reset = async (listingId, userId) => {
  const foundListing = await Listing.findById(listingId)
    .populate("owner")
    .populate("buyer");

  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found`);
  if (foundListing.status === "FLUSHED")
    throw new BadRequestError("This listing has already been flushed!");
  if (foundListing.status === "AVAILABLE")
    throw new BadRequestError(
      `This listing is already at its default setting. Staus: ${foundListing.status}`,
    );
  if (
    foundListing.owner._id.toString() !== userId &&
    foundListing.buyer._id.toString() !== userId
  ) {
    throw new ForbiddenError("Not allowed.");
  }

  foundListing.status = "AVAILABLE";
  foundListing.suggestion = null;
  foundListing.buyer = null;
  await foundListing.save();
  return foundListing;
};

const flush = async (listingId, ownerId) => {
  const foundListing = await Listing.findById(listingId)
    .populate("owner")
    .populate("buyer");
  if (!foundListing)
    throw new NotFoundError(`listing with id ${listingId} not found`);
  if (foundListing.status !== "AGREED")
    throw new BadRequestError("This listing has not been agreed.");
  if (foundListing.owner._id.toString() !== ownerId)
    throw new ForbiddenError("You can only flush your own listing.");
  foundListing.status = "FLUSHED";
  await foundListing.save();
  const foundListingAfterSave = await Listing.findById(listingId)
    .populate("owner")
    .populate("buyer");
  return foundListingAfterSave;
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
