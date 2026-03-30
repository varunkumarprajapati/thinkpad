const cors = require("cors");
const cookieParser = require("cookie-parser");

const auth = require("./middleware/auth.middleware");
const error = require("./middleware/error.middleware");

const noteRoute = require("./routes/noteRoute");
const userRoute = require("./routes/userRoute");
const authRoute = require("./modules/auth/auth.route");

const corsOptions = require("./config/cors");

const express = require("express");
const app = express();

app.use(cookieParser());
app.use(express.json());

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.get("/", (req, res) => {
  res.send("<h1>Home Page</h1>");
});

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/notes", auth, noteRoute);

app.use(error);
app.use("*", (req, res) => res.status(404).json({ message: "No route found" }));

module.exports = app;
