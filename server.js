const express = require("express");
const app = express();
const path = require("path");
const cookieParser = require("cookie-parser");

const pageRoutes = require("./routes/pageRoutes");
require("./config/db");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static("public"));

app.use("/", pageRoutes);

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
