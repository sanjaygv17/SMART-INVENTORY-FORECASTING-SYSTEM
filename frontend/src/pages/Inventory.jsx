import { useEffect, useState } from "react";
import client from "../api/client";

import InventoryTable from "../components/InventoryTable";
import KpiCard from "../components/KpiCard";

import {
    MdInventory,
    MdWarning,
    MdCheckCircle,
    MdCategory,
    MdSearch,
    MdTune,
    MdRefresh,
    MdAddShoppingCart
} from "react-icons/md";


function Inventory() {

    const [inventory, setInventory] = useState([]);

    const [loading, setLoading] = useState(true);

    const [pageError, setPageError] = useState("");

    const [search, setSearch] = useState("");

    const [selectedCategory, setSelectedCategory] = useState("All");

    const [selectedStatus, setSelectedStatus] = useState("All");

    const [selectedItem, setSelectedItem] = useState(null);

    const [restockQuantity, setRestockQuantity] = useState("");

    const [restockLoading, setRestockLoading] = useState(false);


    // =========================================================
    // LOAD INVENTORY
    // =========================================================

    const loadInventory = async ({ showLoading = false } = {}) => {

        try {

            if (showLoading) {
                setLoading(true);
            }

            setPageError("");

            const response = await client.get("/stocks");

            setInventory(response.data.data);

        } catch (error) {

            console.error(error);

            setPageError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Failed to load inventory."
            );

        } finally {

            if (showLoading) {
                setLoading(false);
            }

        }

    };


    useEffect(() => {

        loadInventory({ showLoading: true });

    }, []);


    // =========================================================
    // LOADING SCREEN
    // =========================================================

    if (loading) {

        return (

            <div className="flex min-h-[70vh] items-center justify-center">

                <div className="text-center">

                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

                    <p className="font-medium text-slate-600">

                        Loading Inventory...

                    </p>

                </div>

            </div>

        );

    }


    // =========================================================
    // INVENTORY CALCULATIONS
    // =========================================================

    const lowStock = inventory.filter(

        item =>
            item.currentStock > 0 &&
            item.currentStock <= item.reorderLevel

    ).length;


    const outOfStock = inventory.filter(

        item => item.currentStock === 0

    ).length;


    const healthy = inventory.filter(

        item => item.currentStock > item.reorderLevel

    ).length;


    const categories = [

        "All",

        ...new Set(

            inventory.map(item => item.category)

        )

    ];


    // =========================================================
    // FILTER INVENTORY
    // =========================================================

    const filteredInventory = inventory.filter((item) => {

        const searchMatch =

            item.productName

                .toLowerCase()

                .includes(search.toLowerCase());


        const categoryMatch =

            selectedCategory === "All" ||

            item.category === selectedCategory;


        let status = "Healthy";


        if (item.currentStock === 0) {

            status = "Out of Stock";

        }

        else if (

            item.currentStock <= item.reorderLevel

        ) {

            status = "Low Stock";

        }


        const statusMatch =

            selectedStatus === "All" ||

            status === selectedStatus;


        return (

            searchMatch &&

            categoryMatch &&

            statusMatch

        );

    });


    // =========================================================
    // RESTOCK OPEN
    // =========================================================

    const handleOpenRestock = (item) => {

        setSelectedItem(item);

        setRestockQuantity("");

        setPageError("");

    };


    // =========================================================
    // RESTOCK
    // =========================================================

    const handleRestock = async () => {

        if (!selectedItem) {

            return;

        }


        const quantity = Number(restockQuantity);


        if (

            !Number.isInteger(quantity) ||

            quantity <= 0

        ) {

            setPageError(

                "Enter a valid restock quantity."

            );

            return;

        }


        try {

            setRestockLoading(true);

            setPageError("");


            await client.patch(

                `/stocks/${selectedItem._id}/restock`,

                {
                    quantity
                }

            );


            setSelectedItem(null);

            setRestockQuantity("");


            await loadInventory();


        } catch (error) {

            console.error(error);

            setPageError(

                error.response?.data?.message ||

                error.response?.data?.error ||

                "Restock failed."

            );

        } finally {

            setRestockLoading(false);

        }

    };


    // =========================================================
    // RESET FILTERS
    // =========================================================

    const resetFilters = () => {

        setSearch("");

        setSelectedCategory("All");

        setSelectedStatus("All");

    };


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

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">

                            <MdInventory

                                size={28}

                                className="text-blue-600"

                            />

                        </div>


                        <div>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">

                                Inventory Management

                            </h1>

                            <p className="mt-1 text-sm text-slate-500">

                                Monitor stock levels, identify shortages
                                and manage replenishment.

                            </p>

                        </div>

                    </div>

                </div>


                {/* INVENTORY COUNT */}

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">

                        <MdInventory

                            size={21}

                            className="text-blue-600"

                        />

                    </div>


                    <div>

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">

                            Inventory

                        </p>

                        <p className="text-sm font-bold text-slate-700">

                            {inventory.length} Items

                        </p>

                    </div>

                </div>

            </div>


            {/* ================================================= */}
            {/* ERROR */}
            {/* ================================================= */}

            {pageError && (

                <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">

                    <span>

                        {pageError}

                    </span>


                    <button

                        type="button"

                        onClick={() => setPageError("")}

                        className="font-semibold hover:underline"

                    >

                        Dismiss

                    </button>

                </div>

            )}


            {/* ================================================= */}
            {/* KPI SECTION */}
            {/* ================================================= */}

            <section>

                <div className="mb-4">

                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">

                        Inventory Overview

                    </h2>

                    <p className="mt-1 text-xs text-slate-400">

                        Current stock health across your inventory.

                    </p>

                </div>


                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <KpiCard

                        title="Products"

                        value={inventory.length}

                        subtitle="Inventory Items"

                        color="text-blue-600"

                        icon={MdInventory}

                    />


                    <KpiCard

                        title="Low Stock"

                        value={lowStock}

                        subtitle="Needs Reorder"

                        color="text-yellow-600"

                        icon={MdWarning}

                    />


                    <KpiCard

                        title="Healthy"

                        value={healthy}

                        subtitle="Stock Available"

                        color="text-green-600"

                        icon={MdCheckCircle}

                    />


                    <KpiCard

                        title="Categories"

                        value={categories.length - 1}

                        subtitle="Unique Categories"

                        color="text-purple-600"

                        icon={MdCategory}

                    />

                </div>

            </section>


            {/* ================================================= */}
            {/* INVENTORY CATALOG */}
            {/* ================================================= */}

            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">


                {/* SECTION HEADER */}

                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">

                            <MdInventory

                                size={21}

                                className="text-slate-600"

                            />

                        </div>


                        <div>

                            <h2 className="text-lg font-bold text-slate-900">

                                Inventory Catalog

                            </h2>

                            <p className="text-xs text-slate-500">

                                Search, filter and manage stock levels.

                            </p>

                        </div>

                    </div>


                    {/* REFRESH */}

                    <button

                        type="button"

                        onClick={() => loadInventory()}

                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"

                    >

                        <MdRefresh size={19} />

                        Refresh Inventory

                    </button>

                </div>


                {/* ================================================= */}
                {/* FILTERS */}
                {/* ================================================= */}

                <div className="border-b border-slate-100 bg-slate-50/50 p-5">

                    <div className="mb-4 flex items-center gap-2">

                        <MdTune

                            size={18}

                            className="text-slate-500"

                        />

                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">

                            Inventory Filters

                        </span>

                    </div>


                    <div className="grid gap-3 lg:grid-cols-12">


                        {/* SEARCH */}

                        <div className="relative lg:col-span-5">

                            <MdSearch

                                size={21}

                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"

                            />


                            <input

                                type="text"

                                placeholder="Search product..."

                                value={search}

                                onChange={(e) =>

                                    setSearch(e.target.value)

                                }

                                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"

                            />

                        </div>


                        {/* CATEGORY */}

                        <div className="lg:col-span-3">

                            <select

                                value={selectedCategory}

                                onChange={(e) =>

                                    setSelectedCategory(

                                        e.target.value

                                    )

                                }

                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"

                            >

                                {categories.map(category => (

                                    <option

                                        key={category}

                                        value={category}

                                    >

                                        {category === "All"

                                            ? "All Categories"

                                            : category}

                                    </option>

                                ))}

                            </select>

                        </div>


                        {/* STATUS */}

                        <div className="lg:col-span-2">

                            <select

                                value={selectedStatus}

                                onChange={(e) =>

                                    setSelectedStatus(

                                        e.target.value

                                    )

                                }

                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"

                            >

                                <option value="All">

                                    All Status

                                </option>

                                <option value="Healthy">

                                    Healthy

                                </option>

                                <option value="Low Stock">

                                    Low Stock

                                </option>

                                <option value="Out of Stock">

                                    Out of Stock

                                </option>

                            </select>

                        </div>


                        {/* RESET */}

                        <button

                            type="button"

                            onClick={resetFilters}

                            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 lg:col-span-2"

                        >

                            Reset Filters

                        </button>

                    </div>

                </div>


                {/* ================================================= */}
                {/* QUICK STATUS SUMMARY */}
                {/* ================================================= */}

                <div className="grid grid-cols-3 border-b border-slate-100">

                    <div className="border-r border-slate-100 px-5 py-4">

                        <p className="text-xs font-medium text-slate-400">

                            Healthy

                        </p>

                        <p className="mt-1 text-xl font-bold text-green-600">

                            {healthy}

                        </p>

                    </div>


                    <div className="border-r border-slate-100 px-5 py-4">

                        <p className="text-xs font-medium text-slate-400">

                            Low Stock

                        </p>

                        <p className="mt-1 text-xl font-bold text-yellow-600">

                            {lowStock}

                        </p>

                    </div>


                    <div className="px-5 py-4">

                        <p className="text-xs font-medium text-slate-400">

                            Out of Stock

                        </p>

                        <p className="mt-1 text-xl font-bold text-red-600">

                            {outOfStock}

                        </p>

                    </div>

                </div>


                {/* ================================================= */}
                {/* RESULTS */}
                {/* ================================================= */}

                <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center">

                    <div>

                        <p className="text-sm font-semibold text-slate-700">

                            Stock Records

                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">

                            Showing{" "}

                            <span className="font-semibold text-slate-600">

                                {filteredInventory.length}

                            </span>{" "}

                            of{" "}

                            <span className="font-semibold text-slate-600">

                                {inventory.length}

                            </span>{" "}

                            inventory items

                        </p>

                    </div>


                    {(search ||

                        selectedCategory !== "All" ||

                        selectedStatus !== "All") && (

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">

                            Filters Active

                        </span>

                    )}

                </div>


                {/* ================================================= */}
                {/* TABLE */}
                {/* ================================================= */}

                <div className="p-4 md:p-5">

                    <InventoryTable

                        inventory={filteredInventory}

                        onRestock={handleOpenRestock}

                    />

                </div>


            </section>


            {/* ================================================= */}
            {/* RESTOCK PANEL */}
            {/* ================================================= */}

            {selectedItem && (

                <section className="rounded-3xl border border-blue-100 bg-white shadow-lg shadow-blue-100/40">


                    {/* HEADER */}

                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 md:flex-row md:items-center">

                        <div className="flex items-center gap-3">

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">

                                <MdAddShoppingCart

                                    size={23}

                                    className="text-blue-600"

                                />

                            </div>


                            <div>

                                <h2 className="text-lg font-bold text-slate-900">

                                    Restock Inventory

                                </h2>

                                <p className="text-xs text-slate-500">

                                    {selectedItem.productName}

                                    {" · "}

                                    {selectedItem.category}

                                </p>

                            </div>

                        </div>


                        <button

                            type="button"

                            onClick={() => setSelectedItem(null)}

                            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"

                        >

                            Cancel

                        </button>

                    </div>


                    {/* RESTOCK CONTENT */}

                    <div className="grid gap-6 p-6 md:grid-cols-3">


                        {/* CURRENT STOCK */}

                        <div className="rounded-2xl bg-slate-50 p-4">

                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">

                                Current Stock

                            </p>

                            <p className="mt-2 text-2xl font-bold text-slate-800">

                                {selectedItem.currentStock}

                            </p>

                            <p className="mt-1 text-xs text-slate-500">

                                units available

                            </p>

                        </div>


                        {/* REORDER LEVEL */}

                        <div className="rounded-2xl bg-slate-50 p-4">

                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">

                                Reorder Level

                            </p>

                            <p className="mt-2 text-2xl font-bold text-slate-800">

                                {selectedItem.reorderLevel}

                            </p>

                            <p className="mt-1 text-xs text-slate-500">

                                minimum stock target

                            </p>

                        </div>


                        {/* QUANTITY */}

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-slate-700">

                                Quantity to Add

                            </label>

                            <input

                                type="number"

                                min="1"

                                value={restockQuantity}

                                onChange={(e) =>

                                    setRestockQuantity(

                                        e.target.value

                                    )

                                }

                                placeholder="Enter quantity"

                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"

                            />

                        </div>

                    </div>


                    {/* ACTION */}

                    <div className="flex justify-end border-t border-slate-100 px-6 py-4">

                        <button

                            type="button"

                            onClick={handleRestock}

                            disabled={restockLoading}

                            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"

                        >

                            {restockLoading

                                ? "Restocking..."

                                : "Confirm Restock"}

                        </button>

                    </div>


                </section>

            )}

        </div>

    );

}


export default Inventory;