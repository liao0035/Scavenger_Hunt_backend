const { model, Schema, Types } = require("mongoose");
const pointSchema = require("./Point");
const suggestionSchema = require("./Suggestion");

const listingSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required!"],
      minLength: 3,
      maxLength: 255,
    },
    description: {
      type: String,
      required: [true, "Description is required!"],
      minLength: [3, "Description must be at least 3 characters long"],
      maxLength: 255,
    },
    location: {
      type: pointSchema,
      required: true,
      index: "2dsphere",
    },
    images: {
      type: [String],
      validate: [(images) => images.length > 0, "Minimum 1 image required!"],
    },
    status: {
      type: String,
      enum: ["AVAILABLE", "INTERESTED", "SCHEDULED", "AGREED", "FLUSHED"],
      required: true,
    },
    owner: {
      type: Types.ObjectId,
      ref: "User",
    },
    buyer: {
      type: Types.ObjectId,
      ref: "User",
    },
    suggestion: {
      type: suggestionSchema,
      required: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = model("listing", listingSchema);
