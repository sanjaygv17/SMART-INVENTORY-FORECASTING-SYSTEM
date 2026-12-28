import { useState } from "react";
import client from "../api/client";
import { useEffect } from "react";
import ProductSearch from "../components/ProductSearch";
import toast from "react-hot-toast";

function Transactions() {

    const [errors, setErrors] = useState({});
    const [products, setProducts] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [formData, setFormData] = useState({
        productName: "",
        quantitySold: "",
        revenue: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedStock, setSelectedStock] = useState(null);
    

    



    const fetchProducts = async (searchTerm) => {

    console.log("fetchProducts called:", searchTerm);

    if (!searchTerm.trim()) {
        setProducts([]);
        setShowSuggestions(false);
        return;
    }

    try {
        setLoadingProducts(true);

        
        const response = await client.get(`/products?search=${searchTerm}`);

        console.log(response.data);

        setProducts(response.data.data);
        setShowSuggestions(true);

    } catch (error) {
        console.error(error);
    } finally {
        setLoadingProducts(false);
    }
};
const fetchStockDetails = async (productName) => {

    try {

        const response = await client.get(
            `/stocks/product/${encodeURIComponent(productName)}`
        );

        setSelectedStock(response.data.data);

    } catch (error) {

        console.error(error);

        setSelectedStock(null);

    }

};



const validateForm = () => {

    const newErrors = {};

    if (!formData.productName.trim()) {
        newErrors.productName = "Product name is required";
    }

    if (!formData.quantitySold) {
        newErrors.quantitySold = "Quantity is required";
    } else if (Number(formData.quantitySold) <= 0) {
        newErrors.quantitySold = "Quantity must be greater than 0";
    }

    if (!formData.revenue) {
        newErrors.revenue = "Revenue is required";
    } else if (Number(formData.revenue) <= 0) {
        newErrors.revenue = "Revenue must be greater than 0";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
};



const handleSubmit = async (e) => {

    e.preventDefault();

    if (isSubmitting) return;

    if (!validateForm()) {
        return;
    }

    try {

        setIsSubmitting(true);

        const response = await client.post(
            "/transactions",
            formData
        );

        console.log(response.data);
        toast.success("Transaction saved successfully!");

        

      
        setErrors({});

    } catch (error) {

        console.error(error);

       toast.error(
    error.response?.data?.message ||
    "Failed to save transaction."
);

    } finally {

        setIsSubmitting(false);

    }

};



const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({

        ...formData,

        [name]: value

    });

    if (name === "productName") {
        console.log("Searching:", value);
        fetchProducts(value);
    
    }

};
useEffect(() => {

    if (!selectedProduct) return;

    const quantity = Number(formData.quantitySold || 0);

    const sellingPrice = Number(selectedProduct.sellingPrice || 0);

    setFormData(prev => ({

        ...prev,

        revenue: quantity * sellingPrice

    }));

}, [

    formData.quantitySold,

    selectedProduct

]);

   return (
    <div className="h-[calc(100vh-88px)] overflow-hidden px-6 py-4">

        {/* PAGE HEADER */}
        <div className="mb-4 flex items-center justify-between">

            <div>
                <div className="flex items-center gap-2">

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                        <span className="text-lg">🧾</span>
                    </div>

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                        Sales Operations
                    </span>

                </div>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                    New Transaction
                </h1>

                <p className="text-xs text-slate-500">
                    Record a product sale and update your inventory.
                </p>
            </div>


            {/* STATUS */}

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">

                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>

                <div>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">
                        Status
                    </p>

                    <p className="text-xs font-semibold text-slate-700">
                        Ready
                    </p>
                </div>

            </div>

        </div>


        {/* MAIN CARD */}

        <div className="h-[calc(100vh-190px)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50">

            {/* CARD HEADER */}

            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3">

                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                        Transaction Workspace
                    </p>

                    <h2 className="text-base font-bold text-slate-900">
                        Record Sale
                    </h2>
                </div>


                {/* STEPS */}

                <div className="hidden items-center gap-2 sm:flex">

                    <div className="flex items-center gap-1.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                            1
                        </span>

                        <span className="text-xs font-medium text-slate-600">
                            Product
                        </span>
                    </div>

                    <span className="h-px w-6 bg-slate-300"></span>

                    <div className="flex items-center gap-1.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-500">
                            2
                        </span>

                        <span className="text-xs font-medium text-slate-500">
                            Details
                        </span>
                    </div>

                    <span className="h-px w-6 bg-slate-300"></span>

                    <div className="flex items-center gap-1.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-500">
                            3
                        </span>

                        <span className="text-xs font-medium text-slate-500">
                            Confirm
                        </span>
                    </div>

                </div>

            </div>


            {/* CONTENT */}

            <form
                onSubmit={handleSubmit}
                className="h-[calc(100%-69px)]"
            >

                <div className="flex h-full flex-col p-5">


                    {/* TOP AREA */}

                    <div className="grid flex-1 gap-5 lg:grid-cols-2">


                        {/* ========================================= */}
                        {/* LEFT : PRODUCT */}
                        {/* ========================================= */}

                        <div className="flex flex-col">

                            <div className="mb-3 flex items-center gap-2">

                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-[10px] font-bold text-blue-700">
                                    01
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Select Product
                                    </h3>

                                    <p className="text-[11px] text-slate-500">
                                        Search the product being sold.
                                    </p>
                                </div>

                            </div>


                            {/* SEARCH */}

                            <div className="relative">

                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Product Name
                                </label>

                                <div className="relative">

                                    <input
                                        type="text"
                                        name="productName"
                                        value={formData.productName}
                                        onChange={handleChange}
                                        placeholder="Search product..."
                                        className={`w-full rounded-xl border bg-white px-4 py-3 pr-10 text-sm text-slate-800 shadow-sm outline-none transition focus:ring-4 ${
                                            errors.productName
                                                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                                                : "border-slate-300 focus:border-blue-500 focus:ring-blue-50"
                                        }`}
                                    />

                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                                        🔍
                                    </span>

                                </div>


                                {/* SUGGESTIONS */}

                                {showSuggestions && (

                                    <div className="absolute left-0 right-0 z-40 mt-1 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">

                                        {loadingProducts ? (

                                            <div className="flex items-center gap-2 p-3 text-xs text-slate-500">

                                                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"></span>

                                                Searching...

                                            </div>

                                        ) : products.length === 0 ? (

                                            <div className="p-3 text-xs text-slate-500">
                                                No products found.
                                            </div>

                                        ) : (

                                            products.map((product) => (

                                                <button
                                                    type="button"
                                                    key={product._id}
                                                    onClick={() => {

                                                        setSelectedProduct(product);

                                                        fetchStockDetails(
                                                            product.productName
                                                        );

                                                        setFormData(prev => ({
                                                            ...prev,
                                                            productName:
                                                                product.productName
                                                        }));

                                                        setShowSuggestions(false);

                                                    }}
                                                    className="flex w-full items-center justify-between border-b border-slate-100 px-4 py-2.5 text-left hover:bg-blue-50"
                                                >

                                                    <div>

                                                        <p className="text-xs font-semibold text-slate-800">
                                                            {product.productName}
                                                        </p>

                                                        <p className="text-[10px] text-slate-500">
                                                            {product.brand} • {product.category}
                                                        </p>

                                                    </div>

                                                    <span className="text-xs text-slate-400">
                                                        →
                                                    </span>

                                                </button>

                                            ))

                                        )}

                                    </div>

                                )}

                                {errors.productName && (

                                    <p className="mt-1 text-[11px] text-red-500">
                                        {errors.productName}
                                    </p>

                                )}

                            </div>


                            {/* PRODUCT INFORMATION */}

                            {selectedProduct && (

                                <div className="mt-4 flex-1 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-slate-50 p-4">

                                    <div className="mb-3 flex items-center justify-between">

                                        <div>

                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                                                Product Snapshot
                                            </p>

                                            <h3 className="mt-1 text-sm font-bold text-slate-900">
                                                {selectedProduct.productName}
                                            </h3>

                                        </div>

                                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                                            Available
                                        </span>

                                    </div>


                                    <div className="grid grid-cols-2 gap-2">

                                        <div className="rounded-xl border border-slate-200 bg-white p-3">

                                            <p className="text-[10px] uppercase tracking-wide text-slate-400">
                                                Category
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-slate-800">
                                                {selectedProduct.category}
                                            </p>

                                        </div>


                                        <div className="rounded-xl border border-slate-200 bg-white p-3">

                                            <p className="text-[10px] uppercase tracking-wide text-slate-400">
                                                Brand
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-slate-800">
                                                {selectedProduct.brand}
                                            </p>

                                        </div>


                                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">

                                            <p className="text-[10px] uppercase tracking-wide text-emerald-600">
                                                Selling Price
                                            </p>

                                            <p className="mt-1 text-base font-bold text-emerald-700">
                                                ₹{selectedProduct.sellingPrice}
                                            </p>

                                        </div>


                                        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">

                                            <p className="text-[10px] uppercase tracking-wide text-blue-600">
                                                Current Stock
                                            </p>

                                            <p className="mt-1 text-base font-bold text-blue-700">
                                                {selectedStock
                                                    ? selectedStock.currentStock
                                                    : "Loading..."}
                                            </p>

                                        </div>

                                    </div>

                                </div>

                            )}

                        </div>


                        {/* ========================================= */}
                        {/* RIGHT : SALE DETAILS */}
                        {/* ========================================= */}

                        <div className="flex flex-col">

                            <div className="mb-3 flex items-center gap-2">

                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-[10px] font-bold text-indigo-700">
                                    02
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Sale Details
                                    </h3>

                                    <p className="text-[11px] text-slate-500">
                                        Enter quantity and review the total.
                                    </p>
                                </div>

                            </div>


                            <div className="grid gap-3">


                                {/* QUANTITY */}

                                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

                                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                        Quantity Sold
                                    </label>

                                    <input
                                        type="number"
                                        name="quantitySold"
                                        min="1"
                                        value={formData.quantitySold}
                                        onChange={handleChange}
                                        placeholder="Enter quantity"
                                        className={`w-full rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-4 ${
                                            errors.quantitySold
                                                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                                                : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-50"
                                        }`}
                                    />

                                    {errors.quantitySold && (

                                        <p className="mt-1 text-[11px] text-red-500">
                                            {errors.quantitySold}
                                        </p>

                                    )}

                                </div>


                                {/* REVENUE */}

                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">

                                    <div className="flex items-center justify-between">

                                        <label className="text-xs font-semibold text-emerald-800">
                                            Transaction Revenue
                                        </label>

                                        <span className="rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                                            AUTO
                                        </span>

                                    </div>

                                    <div className="relative mt-2">

                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-emerald-600">
                                            ₹
                                        </span>

                                        <input
                                            type="number"
                                            value={formData.revenue}
                                            readOnly
                                            placeholder="0.00"
                                            className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 pl-8 text-lg font-bold text-emerald-700 outline-none"
                                        />

                                    </div>

                                    <p className="mt-1 text-[10px] text-emerald-600">
                                        Quantity × Selling Price
                                    </p>

                                </div>


                                {/* TRANSACTION PREVIEW */}

                                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

                                    <div className="flex items-center justify-between">

                                        <div>

                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                                Transaction Preview
                                            </p>

                                            <p className="mt-1 text-xs font-medium text-slate-700">

                                                {formData.quantitySold || 0} × ₹
                                                {selectedProduct?.sellingPrice || 0}

                                            </p>

                                        </div>

                                        <div className="text-right">

                                            <p className="text-[10px] text-slate-400">
                                                Total
                                            </p>

                                            <p className="text-xl font-bold text-emerald-600">
                                                ₹{Math.round(
                                                    Number(formData.revenue) || 0
                                                )}
                                            </p>

                                        </div>

                                    </div>

                                </div>


                                {/* INFO */}

                                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">

                                    <p className="text-xs font-semibold text-blue-800">
                                        💡 Inventory Update
                                    </p>

                                    <p className="mt-1 text-[11px] leading-5 text-blue-600">
                                        Saving this transaction will record the
                                        sale and update inventory records.
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>


                    {/* ============================================= */}
                    {/* CONFIRM BAR */}
                    {/* ============================================= */}

                    <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">

                        <div className="hidden sm:block">

                            <p className="text-xs font-semibold text-slate-700">
                                Ready to record this sale?
                            </p>

                            <p className="text-[10px] text-slate-400">
                                Review the details before confirming.
                            </p>

                        </div>


                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`ml-auto inline-flex min-w-[210px] items-center justify-center rounded-xl px-6 py-3 text-sm font-bold text-white shadow-md transition-all ${
                                isSubmitting
                                    ? "cursor-not-allowed bg-slate-400"
                                    : "bg-blue-600 shadow-blue-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                            }`}
                        >

                            {isSubmitting ? (

                                <span className="flex items-center gap-2">

                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>

                                    Saving...

                                </span>

                            ) : (

                                <>
                                    ✓ Confirm & Save Sale
                                </>

                            )}

                        </button>

                    </div>

                </div>

            </form>

        </div>

    </div>
);
}

export default Transactions;

