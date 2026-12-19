const Listing = require("../models/listing");

module.exports.index = async (req, res) => {
    const { search, category } = req.query;

    let filter = {};

    // Search filter
    if (search && search.trim() !== "") {
        const searchRegex = {
            $regex: search.trim(),
            $options: "i"
        };

        filter.$or = [
            { title: searchRegex },
            { location: searchRegex },
            { country: searchRegex },
            { category: searchRegex }
        ];
    }

    // Category filter
    if (category && category.trim() !== "") {
        filter.category = category;
    }

    const allListings = await Listing.find(filter);

    res.render("listings/index.ejs", {
        allListings,
        search,
        category,
        currentPage: "all",
    basePath: "/listings"
    });
};

module.exports.renderNewForm = (req,res) => {   
    res.render("./listings/new.ejs")
};

//module.exports.showListing = (async (req,res) => {
   // let { id } = req.params;
   // const listing = await Listing.findById(id)
   //     .populate({ 
    //        path:"reviews",
   //         populate: {
   //             path:"author",
   //         },
   //     })
   //     .populate("owner");
//
   // if (!listing) {
    //        req.flash("error", "Listing not found!");
  //          return res.redirect ("/listings");
  //  }
    
  //  res.render("./listings/show.ejs", { listing });
//});

module.exports.showListing = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findByIdAndUpdate(
        id,
        { $inc: { views: 1 } },
        { new: true, runValidators: true }
    )
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    res.render("./listings/show.ejs", { listing });
};

module.exports.createListing = (async (req, res) => {   
       let url = req.file.path;
       let filename = req.file.filename;
        const newListing = new Listing (req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = {url,filename };
        await newListing.save();
        req.flash("success", "New Listing Created!");
        res.redirect("/listings");
     }) ;

     module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect ("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload","/upload/,w_250");
    res.render("./listings/edit.ejs", { listing ,originalImageUrl});
};

module.exports.updateListing =(async (req,res) => {     
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing });

   if (typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {url,filename};
    await listing.save();
   }
    req.flash("success", "Listing Update!");
    res.redirect(`/listings/${id}`);
});

module.exports.destroyListing = (async (req, res) => {
        let { id } = req.params;
        let deletedListing = await Listing.findByIdAndDelete(id);
        console.log(deletedListing);
        req.flash("success", " Listing Deleted!");
        res.redirect("/listings");
});

module.exports.trending = async (req, res) => {
    const { search, category } = req.query;

    let filter = {};

    // Search filter
    if (search && search.trim() !== "") {
        const searchRegex = {
            $regex: search.trim(),
            $options: "i"
        };

        filter.$or = [
            { title: searchRegex },
            { location: searchRegex },
            { country: searchRegex },
            { category: searchRegex }
        ];
    }

    // Category filter
    if (category && category.trim() !== "") {
        filter.category = category;
    }

    const allListings = await Listing.find(filter)
        .sort({ views: -1 })
        .limit(12);

    res.render("listings/index.ejs", {
        allListings,
        search,
        category,
        currentPage: "trending",
        basePath: "/listings/trending"
    });
};

    