import { useEffect, useState } from "react";
import client from "../api/client";

import AlertCard from "../components/AlertCard";
import KpiCard from "../components/KpiCard";

import {
    MdWarning,
    MdError,
    MdCheckCircle,
    MdNotificationsActive,
    MdRefresh,
    MdTune,
    MdNotificationsNone
} from "react-icons/md";


function Alerts() {

    const [alerts, setAlerts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [filter, setFilter] = useState("All");

    const [error, setError] = useState("");


    // =========================================================
    // FETCH ALERTS
    // =========================================================

    const fetchAlerts = async ({ showLoading = false } = {}) => {

        try {

            if (showLoading) {
                setLoading(true);
            }

            setError("");

            const response = await client.get("/alerts");

            setAlerts(response.data.data);

        } catch (error) {

            console.error("Alerts Error:", error);

            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Failed to load inventory alerts."
            );

        } finally {

            if (showLoading) {
                setLoading(false);
            }

        }

    };


    useEffect(() => {

        fetchAlerts({ showLoading: true });

    }, []);


    // =========================================================
    // COUNTS
    // =========================================================

    const criticalAlerts = alerts.filter(

        alert => alert.severity === "Critical"

    ).length;


    const warningAlerts = alerts.filter(

        alert => alert.severity === "Warning"

    ).length;


    const healthyProducts = alerts.filter(

        alert => alert.severity === "Healthy"

    ).length;


    const activeAlerts =

        criticalAlerts + warningAlerts;


    // =========================================================
    // FILTER
    // =========================================================

    const filteredAlerts =

        filter === "All"

            ? alerts

            : alerts.filter(

                alert => alert.severity === filter

            );


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (

            <div className="flex min-h-[70vh] items-center justify-center">

                <div className="text-center">

                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

                    <p className="font-medium text-slate-600">

                        Loading Inventory Alerts...

                    </p>

                </div>

            </div>

        );

    }


    // =========================================================
    // PAGE
    // =========================================================

    return (

        <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">


            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                <div>

                    <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50">

                            <MdNotificationsActive

                                size={28}

                                className="text-red-600"

                            />

                        </div>


                        <div>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">

                                Inventory Alerts

                            </h1>

                            <p className="mt-1 text-sm text-slate-500">

                                Monitor stock exceptions and identify
                                products requiring attention.

                            </p>

                        </div>

                    </div>

                </div>


                {/* ACTIVE ALERTS */}

                <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-white px-5 py-3 shadow-sm">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">

                        <MdNotificationsActive

                            size={21}

                            className="text-red-600"

                        />

                    </div>


                    <div>

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">

                            Active Alerts

                        </p>

                        <p className="text-sm font-bold text-red-600">

                            {activeAlerts} Requires Attention

                        </p>

                    </div>

                </div>

            </div>


            {/* ================================================= */}
            {/* ERROR */}
            {/* ================================================= */}

            {error && (

                <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">

                    <span>

                        {error}

                    </span>


                    <button

                        type="button"

                        onClick={() => setError("")}

                        className="font-semibold hover:underline"

                    >

                        Dismiss

                    </button>

                </div>

            )}


            {/* ================================================= */}
            {/* ALERT OVERVIEW */}
            {/* ================================================= */}

            <section>

                <div className="mb-4">

                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">

                        Alert Overview

                    </h2>

                    <p className="mt-1 text-xs text-slate-400">

                        Current inventory health and stock exceptions.

                    </p>

                </div>


                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">


                    {/* ACTIVE */}

                    <KpiCard

                        title="Active Alerts"

                        value={activeAlerts}

                        subtitle="Needs Attention"

                        color="text-red-600"

                        icon={MdNotificationsActive}

                    />


                    {/* CRITICAL */}

                    <KpiCard

                        title="Critical"

                        value={criticalAlerts}

                        subtitle="Immediate Attention"

                        color="text-red-600"

                        icon={MdError}

                    />


                    {/* WARNING */}

                    <KpiCard

                        title="Warnings"

                        value={warningAlerts}

                        subtitle="Needs Reorder"

                        color="text-yellow-600"

                        icon={MdWarning}

                    />


                    {/* HEALTHY */}

                    <KpiCard

                        title="Healthy"

                        value={healthyProducts}

                        subtitle="Inventory Healthy"

                        color="text-green-600"

                        icon={MdCheckCircle}

                    />

                </div>

            </section>


            {/* ================================================= */}
            {/* ALERT CENTER */}
            {/* ================================================= */}

            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">


                {/* SECTION HEADER */}

                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">

                            <MdNotificationsNone

                                size={21}

                                className="text-slate-600"

                            />

                        </div>


                        <div>

                            <h2 className="text-lg font-bold text-slate-900">

                                Alert Center

                            </h2>

                            <p className="text-xs text-slate-500">

                                Review inventory exceptions by severity.

                            </p>

                        </div>

                    </div>


                    {/* REFRESH */}

                    <button

                        type="button"

                        onClick={() => fetchAlerts()}

                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"

                    >

                        <MdRefresh size={19} />

                        Refresh Alerts

                    </button>

                </div>


                {/* ================================================= */}
                {/* FILTER BAR */}
                {/* ================================================= */}

                <div className="border-b border-slate-100 bg-slate-50/50 p-5">

                    <div className="mb-4 flex items-center gap-2">

                        <MdTune

                            size={18}

                            className="text-slate-500"

                        />

                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">

                            Filter Alerts

                        </span>

                    </div>


                    <div className="flex flex-wrap gap-2">


                        {/* ALL */}

                        <button

                            type="button"

                            onClick={() => setFilter("All")}

                            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${

                                filter === "All"

                                    ? "bg-slate-800 text-white shadow-sm"

                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"

                            }`}

                        >

                            All

                            <span className="ml-2 opacity-70">

                                {alerts.length}

                            </span>

                        </button>


                        {/* CRITICAL */}

                        <button

                            type="button"

                            onClick={() => setFilter("Critical")}

                            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${

                                filter === "Critical"

                                    ? "bg-red-600 text-white shadow-sm"

                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-red-50"

                            }`}

                        >

                            Critical

                            <span className="ml-2 opacity-70">

                                {criticalAlerts}

                            </span>

                        </button>


                        {/* WARNING */}

                        <button

                            type="button"

                            onClick={() => setFilter("Warning")}

                            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${

                                filter === "Warning"

                                    ? "bg-yellow-500 text-white shadow-sm"

                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-yellow-50"

                            }`}

                        >

                            Warning

                            <span className="ml-2 opacity-70">

                                {warningAlerts}

                            </span>

                        </button>


                        {/* HEALTHY */}

                        <button

                            type="button"

                            onClick={() => setFilter("Healthy")}

                            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${

                                filter === "Healthy"

                                    ? "bg-green-600 text-white shadow-sm"

                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-green-50"

                            }`}

                        >

                            Healthy

                            <span className="ml-2 opacity-70">

                                {healthyProducts}

                            </span>

                        </button>

                    </div>

                </div>


                {/* ================================================= */}
                {/* RESULTS SUMMARY */}
                {/* ================================================= */}

                <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center">

                    <div>

                        <p className="text-sm font-semibold text-slate-700">

                            Inventory Exceptions

                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">

                            Showing{" "}

                            <span className="font-semibold text-slate-600">

                                {filteredAlerts.length}

                            </span>{" "}

                            of{" "}

                            <span className="font-semibold text-slate-600">

                                {alerts.length}

                            </span>{" "}

                            records

                        </p>

                    </div>


                    <div className="flex items-center gap-2">

                        <span className="h-2 w-2 rounded-full bg-red-500"></span>

                        <span className="text-xs font-medium text-slate-500">

                            {activeAlerts} active

                        </span>

                    </div>

                </div>


                {/* ================================================= */}
                {/* ALERT CARDS */}
                {/* ================================================= */}

                <div className="p-5 md:p-6">


                    {filteredAlerts.length > 0 ? (

                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                            {filteredAlerts.map((alert) => (

                                <AlertCard

                                    key={alert.id}

                                    product={alert.product}

                                    currentStock={alert.currentStock}

                                    reorderLevel={alert.reorderLevel}

                                    severity={alert.severity}

                                    message={alert.message}

                                />

                            ))}

                        </div>

                    ) : (

                        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center">

                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50">

                                <MdCheckCircle

                                    size={30}

                                    className="text-green-600"

                                />

                            </div>


                            <h3 className="text-base font-bold text-slate-800">

                                No Alerts Found

                            </h3>


                            <p className="mt-1 max-w-md text-sm text-slate-500">

                                There are no inventory alerts matching
                                the selected filter.

                            </p>

                        </div>

                    )}

                </div>

            </section>


        </div>

    );

}


export default Alerts;