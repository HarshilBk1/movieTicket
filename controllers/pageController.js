const User = require("../models/user");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
// const booking = require("../models/booking");
const Booking = require("../models/booking");
const Movie = require("../models/movie");

// Create a transporter
// NOTE: For production, use environment variables for credentials.
// For testing, you can use Ethereal (https://ethereal.email) or your own Gmail with App Password.
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'harshilbk1@gmail.com',
        pass: 'rvqibztpfocqrakd'
    }
});
transporter.verify((error, success) => {
    if (error) {
        console.log("Transporter Error:", error);
    } else {
        console.log("Email server ready ");
    }
});

exports.homePage = (req, res) => {
    res.render("index");
};


exports.loginPage = (req, res) => {
    res.render("login");

}
exports.registerPage = (req, res) => {
    res.render("register");
}
// Mock Data for Movies (Shared between User & Admin)

// Removed hardcoded movies array as we now use MongoDB

exports.userPanel = async (req, res) => {
    if (!req.cookies.user) {
        return res.redirect("/login");
    }
    try {
        const movies = await Movie.find();
        res.render("userPanel", { movies });
    } catch (err) {
        console.log(err);
        res.status(500).send("Error fetching movies");
    }
}


exports.registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });

        await newUser.save();

        // Auto-login: Set cookies and redirect to panel
        res.cookie('user', newUser._id.toString());
        res.cookie('userEmail', newUser.email);
        res.redirect("/login");

    } catch (err) {
        console.log(err);
        res.send("Error");
    }
};

exports.loginUser = async (req, res) => {
    const addminEmail = "admin@gmail.com";
    const password = "admin@123";
    try {
        const { username, email, password } = req.body;

        const user = await User.findOne({ email });

        //for admin check
        if (email === addminEmail && password === password) {
            res.cookie("admin", "true");
            return res.redirect("/adminPanel");
        }

        if (!user) {
            return res.status(401).send("Invalid username or password");
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).send("Invalid username or password");
        }

        res.cookie('user', user._id.toString()); // Simple cookie
        res.cookie('userEmail', user.email);
        res.redirect("/userPanel");

    } catch (err) {
        console.log(err);
        res.send("Error");
    }
};


exports.bookingPage = (req, res) => {
    const movieName = req.query.movie || "Unknown Movie";
    const movieImage = req.query.image || "https://image.tmdb.org/t/p/w500/1E5baAaEse26fej7uHcjOgEE2t2.jpg"; // Default placeholder (Fast X)


    const movieDetails = {
        rating: "4.5",
        genre: "Action, Adventure, Crime",
        description: "Dom Toret to and his family are targeted by the vengeful son of drug kingpin Hernan Reyes.",
        duration: "2h 21m"
    };

    // TEMP timing data
    const shows = [
        { time: "10:00 AM", screen: "Screen 1", type: "2D" },
        { time: "01:30 PM", screen: "Screen 2", type: "3D" },
        { time: "06:00 PM", screen: "Screen 3", type: "IMAX" },
        { time: "09:30 PM", screen: "Screen 1", type: "2D" }
    ];

    res.render("booking", {
        movieName,
        movieImage,
        movieDetails,
        shows
    });
};

exports.seatsPage = (req, res) => {
    const movieName = req.query.movie || "Unknown Movie";
    const showTime = req.query.time;

    const date = req.query.date;

    res.render("seats", {
        movieName,
        showTime,
        date
    });
};

exports.adminPanel = async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ _id: -1 }); // Get latest bookings first
        res.render("adminPanel", { bookings });
    } catch (err) {
        console.error("Admin Panel Error:", err);
        res.status(500).send("Internal Server Error");
    }
};

exports.addMovie = (req, res) => {
    res.render("addMovie");
};

exports.addMoviePost = async (req, res) => {
    try {
        const { title, genre, rating, image } = req.body;
        const newMovie = new Movie({ title, genre, rating: parseFloat(rating), image });
        await newMovie.save();
        res.redirect("/addMovie"); // Redirect to show the new movie
    } catch (err) {
        console.log(err);
        res.status(500).send("Error adding movie");
    }
};

exports.confirmBooking = async (req, res) => {
    try {
        const { movieName, seats, totalPrice, showTime, showDate } = req.body;
        const userId = req.cookies.user;
        const email = req.cookies.userEmail;



        const newBooking = new Booking({
            userId,
            userEmail: email,
            movieName,
            showTime,
            showDate,
            seats,
            totalPrice
        });
        await newBooking.save();

        if (!email) {
            console.log("Booking failed: userEmail cookie missing.");
            return res.status(401).json({ success: false, message: "User not logged in. Please log in again." });
        }

        const mailOptions = {
            from: '"CineBook" <harshilbk1@gmail.com>',
            to: email,
            subject: `Booking Confirmation - ${movieName}`,
            html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 15px; background-color: #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <h1 style="color: #bc13fe; margin: 0; font-size: 28px;">Booking Confirmed!</h1>
                        <p style="color: #666; font-size: 16px;">Get ready for the show!</p>
                    </div>
                    
                    <div style="border-top: 2px dashed #eee; border-bottom: 2px dashed #eee; padding: 20px 0; margin-bottom: 20px;">
                        <h3 style="color: #333; margin-top: 0;">Movie: <span style="color: #bc13fe;">${movieName}</span></h3>
                        <p style="margin: 10px 0; font-size: 16px; color: #555;"><strong>Seats:</strong> ${seats.join(', ')}</p>
                        <p style="margin: 10px 0; font-size: 16px; color: #555;"><strong>Total Amount:</strong> ₹${totalPrice}</p>
                    </div>

                    <p style="font-size: 15px; color: #777; line-height: 1.6;">
                        Thank you for booking with CineBook. Please show this email at the theater entrance to collect your physical tickets.
                    </p>
                    
                    <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
                        <p>&copy; 2024 CineBook Inc. All rights reserved.</p>
                    </div>
                </div>
            `
        };

        // Send email
        await transporter.sendMail(mailOptions);
        console.log(`Booking confirmation sent to: ${email}`);

        res.json({ success: true });

    } catch (err) {
        console.error('Nodemailer Error:', err);
        res.status(500).json({ success: false, message: "Failed to send email. Please check server logs." });
    }
};


exports.moviesDetails = async (req, res) => {
    try {
        const movies = await Movie.find();
        res.render("moviesDetails", { movies });
    } catch (err) {
        console.log(err);
        res.status(500).send("Error fetching movie details");
    }
};

exports.deleteMovie = async (req, res) => {
    try {
        const movieId = req.params.id;

        await Movie.findByIdAndDelete(movieId);

        res.redirect("/moviesDetails"); // pacha movies page
    } catch (error) {
        console.log(error);
        res.status(500).send("Error deleting movie");
    }
};



