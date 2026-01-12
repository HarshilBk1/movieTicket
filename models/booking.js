const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    userEmail: String,

    movieName: String,
    showTime: String,
    showDate: String,
    seats: [String],
    totalPrice: Number,
    status: {
        type: String,
        default: "Confirmed"
    }
});


module.exports = mongoose.model("Booking", bookingSchema);
