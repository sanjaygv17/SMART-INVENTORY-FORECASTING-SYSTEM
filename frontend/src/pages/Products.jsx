import { useEffect, useState } from "react";
import client from "../api/client";

import ProductTable from "../components/ProductTable";
import KpiCard from "../components/KpiCard";

import ProductDetailsModal from "../components/ProductDetailsModal";
import ProductFormModal from "../components/ProductFormModal";

import {
    MdInventory,
    MdCategory,
    MdBusiness,
    MdCurrencyRupee,
    MdSearch,
    MdAdd,
    MdTune
} from "react-icons/md";


function Products() {

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");

    const [selectedCategory, setSelectedCategory] = useState("All");

    const [selectedBrand, setSelectedBrand] = useState("All");

    const [editingProduct, setEditingProduct] = useState(null);

    const [showEditModal, setShowEditModal] = useState(false);

    const [selectedProduct, setSelectedProduct] = useState(null);

    const [showModal, setShowModal] = useState(false);


    // =========================================================
    // FETCH PRODUCTS
    // =========================================================

    const fetchProducts = async () => {

        try {

            const response = await client.get("/products");

            console.log(response.data);

            setProducts(response.data.data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        fetchProducts();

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
                        Loading Products...
                    </p>

                </div>

            </div>

        );

    }


    // =========================================================
    // KPI CALCULATIONS
    // =========================================================

    const totalCategories = new Set(

        products.map(product => product.category)

    ).size;


    const totalBrands = new Set(

        products.map(product => product.brand)

    ).size;


    const averageSellingPrice = products.length

        ? (

            products.reduce(

                (sum, product) =>

                    sum + (Number(product.sellingPrice) || 0),

                0

            ) / products.length

        ).toFixed(2)

        : 0;


    // =========================================================
    // FILTER OPTIONS
    // =========================================================

    const categories = [

        "All",

        ...new Set(

            products.map(product => product.category)

        )

    ];


    const brands = [

        "All",

        ...new Set(

            products

                .filter(product =>

                    selectedCategory === "All"

                        ||

                    product.category === selectedCategory

                )

                .map(product => product.brand)

        )

    ];


    // =========================================================
    // VIEW PRODUCT
    // =========================================================

    const handleView = (product) => {

        setSelectedProduct(product);

        setShowModal(true);

    };


    // =========================================================
    // EDIT PRODUCT
    // =========================================================

    const handleEdit = (product) => {

        setEditingProduct(product);

        setShowEditModal(true);

    };


    // =========================================================
    // SAVE PRODUCT
    // =========================================================

    const handleSave = async (updatedData) => {

        try {

            await client.put(

                `/products/${editingProduct._id}`,

                updatedData

            );

            await fetchProducts();

            setShowEditModal(false);

            setEditingProduct(null);

        }

        catch (error) {

            console.error(error);

        }

    };


    // =========================================================
    // DELETE PRODUCT
    // =========================================================

    const handleDelete = (product) => {

        console.log("Delete", product);

    };


    // =========================================================
    // FILTER PRODUCTS
    // =========================================================

    const filteredProducts = products.filter((product) => {

        const searchMatch =

            product.productName

                .toLowerCase()

                .includes(search.toLowerCase());


        const categoryMatch =

            selectedCategory === "All"

                ||

            product.category === selectedCategory;


        const brandMatch =

            selectedBrand === "All"

                ||

            product.brand === selectedBrand;


        return (

            searchMatch &&

            categoryMatch &&

            brandMatch

        );

    });


    // =========================================================
    // RESET FILTERS
    // =========================================================

    const resetFilters = () => {

        setSearch("");

        setSelectedCategory("All");

        setSelectedBrand("All");

    };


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

                                Products

                            </h1>

                            <p className="mt-1 text-sm text-slate-500">

                                Manage product master information,
                                categories and brands.

                            </p>

                        </div>

                    </div>

                </div>


                {/* PRODUCT COUNT */}

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">

                        <MdInventory
                            size={21}
                            className="text-blue-600"
                        />

                    </div>


                    <div>

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">

                            Catalog

                        </p>

                        <p className="text-sm font-bold text-slate-700">

                            {products.length} Products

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

                        Product Overview

                    </h2>

                    <p className="mt-1 text-xs text-slate-400">

                        Summary of your current product catalog

                    </p>

                </div>


                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <KpiCard

                        title="Total Products"

                        value={products.length}

                        subtitle="Registered Products"

                        color="text-blue-600"

                        icon={MdInventory}

                    />


                    <KpiCard

                        title="Categories"

                        value={totalCategories}

                        subtitle="Unique Categories"

                        color="text-emerald-600"

                        icon={MdCategory}

                    />


                    <KpiCard

                        title="Brands"

                        value={totalBrands}

                        subtitle="Available Brands"

                        color="text-purple-600"

                        icon={MdBusiness}

                    />


                    <KpiCard

                        title="Avg. Selling Price"

                        value={`₹${averageSellingPrice}`}

                        subtitle="Across All Products"

                        color="text-orange-600"

                        icon={MdCurrencyRupee}

                    />

                </div>

            </section>


            {/* ================================================= */}
            {/* PRODUCT CATALOG */}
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

                                Product Catalog

                            </h2>

                            <p className="text-xs text-slate-500">

                                Search, filter and manage your products.

                            </p>

                        </div>

                    </div>


                    {/* ADD PRODUCT */}

                    <button

                        type="button"

                        onClick={() => {

                            setEditingProduct(null);

                            setShowEditModal(true);

                        }}

                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"

                    >

                        <MdAdd size={20} />

                        Add Product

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

                            Filters

                        </span>

                    </div>


                    <div className="grid gap-3 lg:grid-cols-12">


                        {/* SEARCH */}

                        <div className="relative lg:col-span-6">

                            <MdSearch

                                size={21}

                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"

                            />


                            <input

                                type="text"

                                placeholder="Search by product name..."

                                value={search}

                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }

                                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"

                            />

                        </div>


                        {/* CATEGORY */}

                        <div className="lg:col-span-2">

                            <select

                                value={selectedCategory}

                                onChange={(e) => {

                                    setSelectedCategory(
                                        e.target.value
                                    );

                                    setSelectedBrand("All");

                                }}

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


                        {/* BRAND */}

                        <div className="lg:col-span-2">

                            <select

                                value={selectedBrand}

                                onChange={(e) =>
                                    setSelectedBrand(
                                        e.target.value
                                    )
                                }

                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"

                            >

                                {brands.map(brand => (

                                    <option

                                        key={brand}

                                        value={brand}

                                    >

                                        {brand === "All"
                                            ? "All Brands"
                                            : brand}

                                    </option>

                                ))}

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
                {/* RESULTS INFO */}
                {/* ================================================= */}

                <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center">

                    <div>

                        <p className="text-sm font-semibold text-slate-700">

                            Product Records

                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">

                            Showing{" "}

                            <span className="font-semibold text-slate-600">

                                {filteredProducts.length}

                            </span>{" "}

                            of{" "}

                            <span className="font-semibold text-slate-600">

                                {products.length}

                            </span>{" "}

                            products

                        </p>

                    </div>


                    {(search ||
                        selectedCategory !== "All" ||
                        selectedBrand !== "All") && (

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">

                            Filters Active

                        </span>

                    )}

                </div>


                {/* ================================================= */}
                {/* PRODUCT TABLE */}
                {/* ================================================= */}

                <div className="p-4 md:p-5">

                    <ProductTable

                        products={filteredProducts}

                        onView={handleView}

                        onEdit={handleEdit}

                        onDelete={handleDelete}

                    />

                </div>

            </section>


            {/* ================================================= */}
            {/* PRODUCT DETAILS MODAL */}
            {/* ================================================= */}

            <ProductDetailsModal

                product={selectedProduct}

                open={showModal}

                onClose={() => {

                    setShowModal(false);

                    setSelectedProduct(null);

                }}

            />


            {/* ================================================= */}
            {/* PRODUCT FORM MODAL */}
            {/* ================================================= */}

            <ProductFormModal

                open={showEditModal}

                product={editingProduct}

                onClose={() => {

                    setShowEditModal(false);

                    setEditingProduct(null);

                }}

                onSave={handleSave}

            />


        </div>

    );

}


export default Products;