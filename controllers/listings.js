const mongoose = require("mongoose");
const Listing = require("../models/listing");
const axios = require("axios");

// ─── helper: fetch coordinates from Geoapify ────────────────────────────────
async function geocode(locationText) {
  const response = await axios.get(
    "https://api.geoapify.com/v1/geocode/search",
    {
      params: {
        text: locationText,
        apiKey: process.env.GEOAPIFY_API_KEY,
        limit: 1,
      },
      timeout: 8000, // fail fast if API is slow
    }
  );

  const features = response.data.features;
  if (!features || features.length === 0) return null;

  return features[0].geometry.coordinates; // [longitude, latitude]
}

// ─── INDEX ───────────────────────────────────────────────────────────────────
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", { allListings });
};

// ─── NEW FORM ────────────────────────────────────────────────────────────────
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};

// ─── SHOW ────────────────────────────────────────────────────────────────────
module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    req.flash("error", "Invalid Listing ID!");
    return res.redirect("/listings");
  }

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" },
    })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  res.render("listings/show", { listing });
};

// ─── CREATE ──────────────────────────────────────────────────────────────────
module.exports.createListing = async (req, res) => {
  const location = req.body.listing.location;

  // Geocode the location
  let coordinates = null;
  try {
    coordinates = await geocode(location);
  } catch (err) {
    console.error("Geocoding error (create):", err.message);
  }

  if (!coordinates) {
    req.flash("error", "Location not found. Please enter a valid location.");
    return res.redirect("/listings/new");
  }

  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  newListing.geometry = {
    type: "Point",
    coordinates: coordinates, // [lng, lat]
  };

  await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect(`/listings/${newListing._id}`);
};

// ─── EDIT FORM ───────────────────────────────────────────────────────────────
module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    req.flash("error", "Invalid Listing ID!");
    return res.redirect("/listings");
  }

  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace(
    "/upload",
    "/upload/h_250,w_325,c_fill"
  );
  res.render("listings/edit", { listing, originalImageUrl });
};

// ─── UPDATE ──────────────────────────────────────────────────────────────────
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    req.flash("error", "Invalid Listing ID!");
    return res.redirect("/listings");
  }

  let listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  // Save the old location so we know if it changed
  const oldLocation = listing.location;

  Object.assign(listing, req.body.listing);

  // Only re-geocode if the location text has changed
  if (listing.location !== oldLocation || !listing.geometry?.coordinates?.length) {
    try {
      const coordinates = await geocode(listing.location);
      if (coordinates) {
        listing.geometry = { type: "Point", coordinates };
      } else {
        req.flash("error", "Could not geocode the new location. Coordinates not updated.");
      }
    } catch (err) {
      console.error("Geocoding error (update):", err.message);
      req.flash("error", "Geocoding service unavailable. Coordinates not updated.");
    }
  }

  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }

  await listing.save();
  req.flash("success", "Listing Updated Successfully!");
  res.redirect(`/listings/${id}`);
};

// ─── DELETE ──────────────────────────────────────────────────────────────────
module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    req.flash("error", "Invalid Listing ID!");
    return res.redirect("/listings");
  }

  const deletedListing = await Listing.findByIdAndDelete(id);

  if (!deletedListing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  req.flash("success", "Listing Deleted Successfully!");
  res.redirect("/listings");
};