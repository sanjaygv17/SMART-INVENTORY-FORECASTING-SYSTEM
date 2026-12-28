import { useEffect, useState } from "react";
import client from "../api/client";

import SalesChart from "../components/SalesChart";

import {
    MdInventory,
    MdCurrencyRupee,
    MdReceiptLong,
    MdWarning,
    MdDashboard,
    MdTrendingUp,
    MdCheckCircle,
    MdError,
    MdAutoGraph,
    MdShoppingCart
} from "react-icons/md";


function Dashboard() {

    const [dashboardData, setDashboardData] = useState({

        totalProducts: 0,
        totalCurrentStock: 0,
        totalRevenue: 0,
        totalTransactions: 0,

        lowStockItems: 0,
        criticalStockItems: 0,

        inventoryHealth: {
            healthy: 0,
            low: 0,
            critical: 0
        },

        topSellingProducts: [],
        recentTransactions: [],
        criticalAlerts: [],
        inventoryInsights: []

    });


    const [loading, setLoading] = useState(true);


    // =========================================================
    // FETCH DASHBOARD
    // =========================================================

    const fetchDashboard = async () => {

        try {

            const response =
                await client.get("/dashboard-data");

            setDashboardData(
                response.data.data
            );

        } catch (error) {

            console.error(
                "Dashboard Error:",
                error
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        fetchDashboard();

    }, []);


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (

            <div className="flex min-h-[70vh] items-center justify-center">

                <div className="text-center">

                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

                    <p className="font-medium text-slate-600">
                        Loading Dashboard...
                    </p>

                </div>

            </div>

        );

    }


    // =========================================================
    // INVENTORY HEALTH
    // =========================================================

    const healthy =
        dashboardData.inventoryHealth?.healthy || 0;

    const low =
        dashboardData.inventoryHealth?.low || 0;

    const critical =
        dashboardData.inventoryHealth?.critical || 0;


    const totalStockItems =
        healthy + low + critical;


    const healthyPercentage =
        totalStockItems > 0
            ? Math.round((healthy / totalStockItems) * 100)
            : 0;

    const lowPercentage =
        totalStockItems > 0
            ? Math.round((low / totalStockItems) * 100)
            : 0;

    const criticalPercentage =
        totalStockItems > 0
            ? Math.round((critical / totalStockItems) * 100)
            : 0;


    // =========================================================
    // KPI CARDS
    // =========================================================

    const kpiCards = [

        {
            title: "Total Products",
            value: dashboardData.totalProducts,
            description: "Products in catalog",
            icon: MdInventory,
            iconBg: "bg-blue-50",
            iconColor: "text-blue-600"
        },

        {
            title: "Current Stock",
            value: dashboardData.totalCurrentStock,
            description: "Units available",
            icon: MdShoppingCart,
            iconBg: "bg-indigo-50",
            iconColor: "text-indigo-600"
        },

        {
            title: "Total Revenue",
            value: `₹${dashboardData.totalRevenue.toLocaleString("en-IN")}`,
            description: "Recorded sales revenue",
            icon: MdCurrencyRupee,
            iconBg: "bg-emerald-50",
            iconColor: "text-emerald-600"
        },

        {
            title: "Transactions",
            value: dashboardData.totalTransactions,
            description: "Sales transactions",
            icon: MdReceiptLong,
            iconBg: "bg-purple-50",
            iconColor: "text-purple-600"
        },

        {
            title: "Low Stock",
            value: dashboardData.lowStockItems,
            description: "Need attention",
            icon: MdWarning,
            iconBg: "bg-amber-50",
            iconColor: "text-amber-600"
        },

        {
            title: "Critical Stock",
            value: dashboardData.criticalStockItems,
            description: "Immediate action",
            icon: MdError,
            iconBg: "bg-red-50",
            iconColor: "text-red-600"
        }

    ];


    return (

        <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">


            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                <div>

                    <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">

                            <MdDashboard
                                size={28}
                                className="text-blue-600"
                            />

                        </div>


                        <div>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Dashboard
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Monitor inventory, sales and business performance.
                            </p>

                        </div>

                    </div>

                </div>


                {/* SYSTEM STATUS */}

                <div className="flex items-center gap-4">

                    <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2">

                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>

                        <span className="text-xs font-semibold text-emerald-700">
                            System Operational
                        </span>

                    </div>


                    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Today
                        </p>

                        <p className="text-sm font-bold text-slate-700">

                            {new Date().toLocaleDateString(
                                "en-IN",
                                {
                                    weekday: "short",
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric"
                                }
                            )}

                        </p>

                    </div>

                </div>

            </div>


            {/* ================================================= */}
            {/* KPI CARDS */}
            {/* ================================================= */}

            <section>

                <div className="mb-4">

                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                        Business Overview
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                        Current inventory and sales indicators
                    </p>

                </div>


                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

                    {kpiCards.map((card) => {

                        const Icon = card.icon;

                        return (

                            <div
                                key={card.title}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                            >

                                <div className="flex items-start justify-between">

                                    <div>

                                        <p className="text-xs font-medium text-slate-500">
                                            {card.title}
                                        </p>

                                        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                                            {card.value}
                                        </p>

                                    </div>


                                    <div
                                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}
                                    >

                                        <Icon
                                            size={21}
                                            className={card.iconColor}
                                        />

                                    </div>

                                </div>


                                <p className="mt-3 text-[11px] text-slate-400">
                                    {card.description}
                                </p>

                            </div>

                        );

                    })}

                </div>

            </section>


            {/* ================================================= */}
            {/* SALES PERFORMANCE */}
            {/* ================================================= */}

            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">

                            <MdTrendingUp
                                size={22}
                                className="text-blue-600"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-bold text-slate-900">
                                Sales Performance
                            </h2>

                            <p className="text-xs text-slate-500">
                                Track sales activity and revenue trends.
                            </p>

                        </div>

                    </div>


                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                        Sales Overview
                    </span>

                </div>


                <div className="p-5 md:p-6">

                    <SalesChart />

                </div>

            </section>


            {/* ================================================= */}
            {/* INVENTORY HEALTH + AI */}
            {/* ================================================= */}

            <div className="grid gap-6 lg:grid-cols-2">


                {/* INVENTORY HEALTH */}

                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">

                            <MdInventory
                                size={22}
                                className="text-emerald-600"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-bold text-slate-900">
                                Inventory Health
                            </h2>

                            <p className="text-xs text-slate-500">
                                Current stock condition
                            </p>

                        </div>

                    </div>


                    {/* Progress */}

                    <div className="mt-7">

                        <div className="mb-2 flex h-3 overflow-hidden rounded-full bg-slate-100">

                            <div
                                className="bg-emerald-500"
                                style={{
                                    width: `${healthyPercentage}%`
                                }}
                            />

                            <div
                                className="bg-amber-400"
                                style={{
                                    width: `${lowPercentage}%`
                                }}
                            />

                            <div
                                className="bg-red-500"
                                style={{
                                    width: `${criticalPercentage}%`
                                }}
                            />

                        </div>


                        <div className="grid grid-cols-3 gap-4">

                            <div>

                                <div className="flex items-center gap-2">

                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>

                                    <span className="text-xs text-slate-500">
                                        Healthy
                                    </span>

                                </div>

                                <p className="mt-1 text-xl font-bold text-slate-900">
                                    {healthy}
                                </p>

                                <p className="text-[11px] text-slate-400">
                                    {healthyPercentage}%
                                </p>

                            </div>


                            <div>

                                <div className="flex items-center gap-2">

                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400"></span>

                                    <span className="text-xs text-slate-500">
                                        Low
                                    </span>

                                </div>

                                <p className="mt-1 text-xl font-bold text-slate-900">
                                    {low}
                                </p>

                                <p className="text-[11px] text-slate-400">
                                    {lowPercentage}%
                                </p>

                            </div>


                            <div>

                                <div className="flex items-center gap-2">

                                    <span className="h-2.5 w-2.5 rounded-full bg-red-500"></span>

                                    <span className="text-xs text-slate-500">
                                        Critical
                                    </span>

                                </div>

                                <p className="mt-1 text-xl font-bold text-slate-900">
                                    {critical}
                                </p>

                                <p className="text-[11px] text-slate-400">
                                    {criticalPercentage}%
                                </p>

                            </div>

                        </div>

                    </div>

                </section>


                {/* AI INVENTORY ADVISOR */}

                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50">

                                <MdAutoGraph
                                    size={22}
                                    className="text-violet-600"
                                />

                            </div>

                            <div>

                                <h2 className="text-lg font-bold text-slate-900">
                                    AI Inventory Advisor
                                </h2>

                                <p className="text-xs text-slate-500">
                                    Forecast-based inventory insights
                                </p>

                            </div>

                        </div>

                    </div>


                    {dashboardData.inventoryInsights.length === 0 ? (

                        <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-center">

                            <MdAutoGraph
                                size={28}
                                className="mx-auto text-slate-300"
                            />

                            <p className="mt-2 text-sm font-medium text-slate-600">
                                No forecast insights available
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Forecast data will appear here when available.
                            </p>

                        </div>

                    ) : (

                        <div className="mt-5 space-y-3">

                            {dashboardData.inventoryInsights
                                .slice(0, 3)
                                .map((item) => (

                                    <div
                                        key={item.productName}
                                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4"
                                    >

                                        <div>

                                            <p className="text-sm font-semibold text-slate-800">
                                                {item.productName}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">

                                                Stock: {item.currentStock}

                                                {" • "}

                                                Forecast: {item.predictedDemand}

                                            </p>

                                        </div>


                                        {item.reorderRecommended ? (

                                            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                                                Reorder
                                            </span>

                                        ) : (

                                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                                                Healthy
                                            </span>

                                        )}

                                    </div>

                                ))}

                        </div>

                    )}

                </section>

            </div>


            {/* ================================================= */}
            {/* TOP SELLING PRODUCTS */}
            {/* ================================================= */}

            <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-6 py-5">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">

                            <MdTrendingUp
                                size={22}
                                className="text-blue-600"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-bold text-slate-900">
                                Top Selling Products
                            </h2>

                            <p className="text-xs text-slate-500">
                                Best performing products based on sales volume.
                            </p>

                        </div>

                    </div>

                </div>


                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-slate-50">

                            <tr>

                                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Product
                                </th>

                                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Units Sold
                                </th>

                                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Revenue
                                </th>

                            </tr>

                        </thead>


                        <tbody className="divide-y divide-slate-100">

                            {dashboardData.topSellingProducts.map(
                                (product, index) => (

                                    <tr
                                        key={product.productName}
                                        className="transition hover:bg-slate-50"
                                    >

                                        <td className="px-6 py-4">

                                            <div className="flex items-center gap-3">

                                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">
                                                    {index + 1}
                                                </span>

                                                <span className="text-sm font-semibold text-slate-800">
                                                    {product.productName}
                                                </span>

                                            </div>

                                        </td>


                                        <td className="px-6 py-4 text-sm font-medium text-slate-700">

                                            {product.unitsSold.toLocaleString("en-IN")}

                                        </td>


                                        <td className="px-6 py-4 text-sm font-bold text-emerald-600">

                                            ₹{product.revenue.toLocaleString("en-IN")}

                                        </td>

                                    </tr>

                                )
                            )}

                        </tbody>

                    </table>

                </div>

            </section>


            {/* ================================================= */}
            {/* RECENT TRANSACTIONS + CRITICAL ALERTS */}
            {/* ================================================= */}

            <div className="grid gap-6 lg:grid-cols-2">


                {/* RECENT TRANSACTIONS */}

                <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-100 px-6 py-5">

                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">

                                <MdReceiptLong
                                    size={22}
                                    className="text-purple-600"
                                />

                            </div>

                            <div>

                                <h2 className="text-lg font-bold text-slate-900">
                                    Recent Transactions
                                </h2>

                                <p className="text-xs text-slate-500">
                                    Latest sales activity
                                </p>

                            </div>

                        </div>

                    </div>


                    <div className="divide-y divide-slate-100">

                        {dashboardData.recentTransactions.map(
                            (transaction) => (

                                <div
                                    key={transaction._id}
                                    className="flex items-center justify-between px-6 py-4"
                                >

                                    <div>

                                        <p className="text-sm font-semibold text-slate-800">
                                            {transaction.productName}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">

                                            Qty: {transaction.quantitySold}

                                            {" • "}

                                            {new Date(
                                                transaction.transactionDate
                                            ).toLocaleDateString("en-IN")}

                                        </p>

                                    </div>


                                    <p className="text-sm font-bold text-emerald-600">

                                        ₹{transaction.revenue.toLocaleString("en-IN")}

                                    </p>

                                </div>

                            )
                        )}

                    </div>

                </section>


                {/* CRITICAL ALERTS */}

                <section className="overflow-hidden rounded-3xl border border-red-100 bg-white shadow-sm">

                    <div className="border-b border-red-100 bg-red-50/50 px-6 py-5">

                        <div className="flex items-center justify-between">

                            <div className="flex items-center gap-3">

                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100">

                                    <MdWarning
                                        size={22}
                                        className="text-red-600"
                                    />

                                </div>

                                <div>

                                    <h2 className="text-lg font-bold text-slate-900">
                                        Critical Alerts
                                    </h2>

                                    <p className="text-xs text-slate-500">
                                        Products requiring immediate attention
                                    </p>

                                </div>

                            </div>


                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">

                                {dashboardData.criticalStockItems}

                            </span>

                        </div>

                    </div>


                    <div className="divide-y divide-slate-100">

                        {dashboardData.criticalAlerts.length === 0 ? (

                            <div className="p-8 text-center">

                                <MdCheckCircle
                                    size={30}
                                    className="mx-auto text-emerald-500"
                                />

                                <p className="mt-2 text-sm font-semibold text-slate-700">
                                    Inventory looks healthy
                                </p>

                            </div>

                        ) : (

                            dashboardData.criticalAlerts.map(
                                (alert) => (

                                    <div
                                        key={alert.productName}
                                        className="flex items-center justify-between px-6 py-4"
                                    >

                                        <div>

                                            <p className="text-sm font-semibold text-slate-800">
                                                {alert.productName}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">

                                                Reorder level:{" "}
                                                {alert.reorderLevel}

                                            </p>

                                        </div>


                                        <div className="text-right">

                                            <p className="text-sm font-bold text-red-600">

                                                {alert.currentStock} units

                                            </p>

                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-red-400">
                                                Critical
                                            </p>

                                        </div>

                                    </div>

                                )
                            )

                        )}

                    </div>

                </section>

            </div>


            {/* ================================================= */}
            {/* FOOTER */}
            {/* ================================================= */}

            <div className="flex items-center justify-center gap-3 pb-2 text-xs text-slate-400">

                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>

                <span>
                    Inventory Management System
                </span>

                <span>•</span>

                <span>
                    Real-time Dashboard
                </span>

            </div>

        </div>

    );

}


export default Dashboard;