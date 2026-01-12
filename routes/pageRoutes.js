const express = require("express");
const router = express.Router();
const pageControlller = require("../controllers/pageController");

router.get("/", pageControlller.homePage);
router.get("/login", pageControlller.loginPage);
router.get("/register", pageControlller.registerPage);
router.post("/register", pageControlller.registerUser);

router.get("/userPanel", pageControlller.userPanel);

router.post("/login", pageControlller.loginUser);


router.get("/booking", pageControlller.bookingPage);
router.get("/seats", pageControlller.seatsPage);
router.get("/adminPanel", pageControlller.adminPanel);

router.get("/addMovie", pageControlller.addMovie);
router.post("/addMovie", pageControlller.addMoviePost);

router.post("/confirmBooking", pageControlller.confirmBooking);


router.get("/moviesDetails", pageControlller.moviesDetails);


router.post("/delete-movie/:id", pageControlller.deleteMovie);
module.exports = router;       