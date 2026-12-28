require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./src/config/db");

const transactionRoutes = require("./src/routes/transactions");
const predictionRoutes = require("./src/routes/predictions");

const productRoutes = require("./src/routes/products");
const chartRoutes = require("./src/routes/charts");
const alertRoutes = require("./src/routes/alerts");
const stockRoutes = require("./src/routes/stocks");
const analyticsRoutes = require("./src/routes/analyticsRoutes");
const dashboardRoutes = require("./src/routes/dashboardRoutes");

const path = require("path");

const app = express();

app.use(cors({
    origin: process.env.smart-inventory-forecasting-system-c23f2vf71-sanjay-c4d9.vercel.app,
    credentials: true
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Smart Inventory Management System API Running Successfully"
    });
});


app.use("/api/transactions", transactionRoutes);
app.use("/api", predictionRoutes);
app.use("/api", dashboardRoutes);
app.use("/api/products", productRoutes);
app.use("/api/charts", chartRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use(

    "/uploads",

    express.static(

        path.join(__dirname, "uploads")

    )

);

const PORT = process.env.PORT || 5000;

connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});