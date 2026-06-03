const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review");

const DEFAULT_IMAGE = {
  url: "https://a0.muscache.com/im/pictures/miso/Hosting-792971728034491216/original/bb89db32-7457-477e-85a5-53e71fbc3653.jpeg",
  filename: "default",
};

const listingSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    image: {
      filename: { type: String, default: DEFAULT_IMAGE.filename },
      url:      { type: String, default: DEFAULT_IMAGE.url },
    },

    price: {
      type: Number,
      min: 0,
    },

    location: {
      type: String,
      trim: true,
    },

    country: {
      type: String,
      trim: true,
    },

    // GeoJSON Point — stores [longitude, latitude] from Geoapify
    geometry: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],   // [lng, lat]
        default: undefined, // don't store empty array; let it be absent until geocoded
      },
    },

    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: "Review",
      },
    ],

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// Virtual — safe image URL fallback
listingSchema.virtual("imageUrl").get(function () {
  return this.image?.url || DEFAULT_IMAGE.url;
});

// Cascade delete reviews when a listing is deleted
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;