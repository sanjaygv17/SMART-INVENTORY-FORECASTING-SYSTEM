const Product = require("../models/Product");
const Stock = require("../models/Stock");
const Transaction = require("../models/Transaction");
const Forecast = require("../models/Forecast");


// ============================================================
// DASHBOARD DATA
// ============================================================

const getDashboardData = async (req, res) => {

    try {

        // ----------------------------------------------------
        // 1. BASIC COUNTS
        // ----------------------------------------------------

        const totalProducts = await Product.countDocuments();

        const totalTransactions = await Transaction.countDocuments();


        // ----------------------------------------------------
        // 2. TOTAL REVENUE
        // ----------------------------------------------------

        const revenueResult = await Transaction.aggregate([

            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$revenue"
                    }
                }
            }

        ]);

        const totalRevenue =
            revenueResult.length > 0
                ? revenueResult[0].totalRevenue
                : 0;


        // ----------------------------------------------------
        // 3. STOCK INFORMATION
        // ----------------------------------------------------

        const stockData = await Stock.find().lean();


        let totalCurrentStock = 0;

        let healthyStockItems = 0;

        let lowStockItems = 0;

        let criticalStockItems = 0;


        stockData.forEach((item) => {

            const currentStock = Number(item.currentStock) || 0;

            const reorderLevel = Number(item.reorderLevel) || 0;


            totalCurrentStock += currentStock;


            // Critical = stock is below 50% of reorder level
            if (
                reorderLevel > 0 &&
                currentStock < reorderLevel * 0.5
            ) {

                criticalStockItems++;

            }

            // Low stock = below reorder level
            else if (
                reorderLevel > 0 &&
                currentStock <= reorderLevel
            ) {

                lowStockItems++;

            }

            // Healthy stock
            else {

                healthyStockItems++;

            }

        });


        // ----------------------------------------------------
        // 4. TOP SELLING PRODUCTS
        // ----------------------------------------------------

        const topSellingProducts =
            await Transaction.aggregate([

                {
                    $group: {

                        _id: "$productName",

                        unitsSold: {
                            $sum: {
                                $ifNull: ["$quantitySold", 0]
                            }
                        },

                        revenue: {
                            $sum: {
                                $ifNull: ["$revenue", 0]
                            }
                        }

                    }
                },

                {
                    $sort: {
                        unitsSold: -1
                    }
                },

                {
                    $limit: 5
                },

                {
                    $project: {

                        _id: 0,

                        productName: "$_id",

                        unitsSold: 1,

                        revenue: 1

                    }
                }

            ]);


        // ----------------------------------------------------
        // 5. RECENT TRANSACTIONS
        // ----------------------------------------------------

        const recentTransactions =
            await Transaction.find()
                .sort({
                    transactionDate: -1
                })
                .limit(5)
                .lean();


        // ----------------------------------------------------
        // 6. CRITICAL STOCK ALERTS
        // ----------------------------------------------------

        const criticalAlerts = stockData

            .filter((item) => {

                const currentStock =
                    Number(item.currentStock) || 0;

                const reorderLevel =
                    Number(item.reorderLevel) || 0;


                return (
                    reorderLevel > 0 &&
                    currentStock < reorderLevel * 0.5
                );

            })

            .slice(0, 5)

            .map((item) => ({

                productName: item.productName,

                currentStock: item.currentStock,

                reorderLevel: item.reorderLevel,

                severity: "Critical"

            }));


        // ----------------------------------------------------
        // 7. FORECAST / AI INSIGHTS
        // ----------------------------------------------------

        const forecasts =
            await Forecast.find()
                .sort({
                    forecastDate: -1
                })
                .limit(10)
                .lean();


        const inventoryInsights = forecasts.map((forecast) => {

            const stock = stockData.find(
                (item) =>
                    item.productName === forecast.productName
            );


            const currentStock =
                stock
                    ? Number(stock.currentStock) || 0
                    : 0;


            const predictedDemand =
                Number(forecast.predictedDemand) || 0;


            return {

                productName: forecast.productName,

                currentStock,

                predictedDemand,

                modelUsed: forecast.modelUsed,

                reorderRecommended:
                    currentStock < predictedDemand

            };

        });


        // ----------------------------------------------------
        // 8. SEND RESPONSE
        // ----------------------------------------------------

        res.status(200).json({

            success: true,

            data: {

                // KPI
                totalProducts,

                totalCurrentStock,

                totalRevenue,

                totalTransactions,

                lowStockItems,

                criticalStockItems,


                // Inventory
                inventoryHealth: {

                    healthy: healthyStockItems,

                    low: lowStockItems,

                    critical: criticalStockItems

                },


                // Dashboard sections
                topSellingProducts,

                recentTransactions,

                criticalAlerts,

                inventoryInsights

            }

        });


    } catch (error) {

        console.error(
            "Dashboard Controller Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: "Failed to load dashboard data",

            error: error.message

        });

    }

};


module.exports = {

    getDashboardData

};