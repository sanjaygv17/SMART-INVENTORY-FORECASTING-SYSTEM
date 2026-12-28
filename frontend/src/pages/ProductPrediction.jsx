import { useState } from "react";
import client from "../api/client";

import {
    MdAutoGraph,
    MdInventory,
    MdTrendingUp,
    MdCalendarMonth,
    MdCurrencyRupee,
    MdSpeed,
    MdSearch,
    MdTune,
    MdCheckCircle,
    MdWarning,
    MdShoppingCart,
    MdCategory,
    MdBusiness,
    MdRefresh
} from "react-icons/md";


function ProductPrediction() {

    // =========================================================
    // BASIC STATE
    // =========================================================

    const [predictionType, setPredictionType] = useState("product");

    const [input, setInput] = useState("");

    const [result, setResult] = useState(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


    // =========================================================
    // SUGGESTIONS
    // =========================================================

    const [products, setProducts] = useState([]);

    const [showSuggestions, setShowSuggestions] = useState(false);

    const [loadingProducts, setLoadingProducts] = useState(false);


    // =========================================================
    // PRODUCT / INVENTORY
    // =========================================================

    const [selectedProduct, setSelectedProduct] = useState(null);

    const [stock, setStock] = useState(null);


    // =========================================================
    // PREDICTION DATA
    // =========================================================

    const [predictionData, setPredictionData] = useState(null);


    // =========================================================
    // FETCH PRODUCT / CATEGORY SUGGESTIONS
    // =========================================================

    const fetchSuggestions = async (search) => {

        if (!search.trim()) {

            setProducts([]);

            setShowSuggestions(false);

            return;

        }


        try {

            setLoadingProducts(true);


            const endpoint =

                predictionType === "product"

                    ? `/products?search=${encodeURIComponent(search)}`

                    : `/categories?search=${encodeURIComponent(search)}`;


            const response = await client.get(endpoint);


            setProducts(response.data.data || []);

            setShowSuggestions(true);


        } catch (error) {

            console.error("Suggestion Error:", error);

            setProducts([]);

        } finally {

            setLoadingProducts(false);

        }

    };


    // =========================================================
    // FETCH STOCK
    // =========================================================

    const fetchStock = async (productName) => {

        try {

            const response = await client.get(

                `/stocks/product/${encodeURIComponent(productName)}`

            );


            setStock(response.data.data);


        } catch (error) {

            console.error("Stock Error:", error);

            setStock(null);

        }

    };


    // =========================================================
    // GET PEAK MONTH
    // =========================================================

    const getPeakMonth = (monthlySales) => {

        if (

            !monthlySales ||

            !Array.isArray(monthlySales) ||

            monthlySales.length === 0

        ) {

            return "-";

        }


        const peak = monthlySales.reduce(

            (max, current) =>

                Number(current.units || 0) >

                Number(max.units || 0)

                    ? current

                    : max

        );


        return peak.month || "-";

    };


    // =========================================================
    // HANDLE PREDICTION
    // =========================================================

    const handlePredict = async (event) => {

        event.preventDefault();


        const value = input.trim();


        if (!value) {

            setError(

                predictionType === "product"

                    ? "Please enter a product name."

                    : "Please enter a category name."

            );


            setResult(null);

            setPredictionData(null);

            return;

        }


        try {

            setLoading(true);

            setError("");

            setResult(null);

            setPredictionData(null);


            const endpoint =

                predictionType === "product"

                    ? "/predict-product"

                    : "/predict-category";


            const params =

                predictionType === "product"

                    ? { product: value }

                    : { category: value };


            const response = await client.get(

                endpoint,

                { params }

            );


            setResult(response.data);


            // =================================================
            // PREDICTED UNITS
            // =================================================

            const predictedUnits = Math.round(

                Number(

                    response.data.predicted_units ??

                    response.data.predictedUnits ??

                    0

                )

            );


            // =================================================
            // SELLING PRICE
            // =================================================

            const sellingPrice =

                Number(

                    selectedProduct?.sellingPrice || 0

                );


            // =================================================
            // CURRENT STOCK
            // =================================================

            const currentStock =

                Number(

                    stock?.currentStock ??

                    selectedProduct?.currentStock ??

                    selectedProduct?.CurrentStock ??

                    0

                );


            // =================================================
            // EXPECTED REVENUE
            // =================================================

            const expectedRevenue = Math.round(

                predictedUnits * sellingPrice

            );


            // =================================================
            // CONFIDENCE
            // =================================================

            const confidence =

                predictedUnits > 200

                    ? 95

                    : predictedUnits > 100

                    ? 90

                    : 85;


            // =================================================
            // TREND
            // =================================================

            const trend =

                predictedUnits > currentStock

                    ? "Increasing"

                    : "Stable";


            // =================================================
            // PEAK MONTH
            // =================================================

            const peakMonth = getPeakMonth(

                response.data.monthlySales

            );


            setPredictionData({

                predictedUnits,

                confidence,

                trend,

                peakMonth,

                expectedRevenue

            });


            // =================================================
            // PRODUCT STOCK
            // =================================================

            if (

                predictionType === "product"

            ) {

                await fetchStock(value);

            }


        } catch (err) {

            console.error("Prediction Error:", err);

            setResult(null);

            setPredictionData(null);


            setError(

                err.response?.data?.error ||

                err.response?.data?.message ||

                err.message ||

                "Prediction failed. Please try again."

            );

        } finally {

            setLoading(false);

        }

    };


    // =========================================================
    // DISPLAY VALUES
    // =========================================================

    const predictedUnits = Math.round(

        Number(

            result?.predicted_units ??

            result?.predictedUnits ??

            0

        )

    );


    const safetyStock =

        Number(stock?.reorderLevel || 20);


    // =========================================================
    // RECOMMENDED ORDER
    // =========================================================

    const recommendedOrder =

        stock && predictionData

            ? Math.round(

                Math.max(

                    0,

                    predictionData.predictedUnits -

                    Number(stock.currentStock) +

                    safetyStock

                )

            )

            : null;


    // =========================================================
    // PRIORITY
    // =========================================================

    const priority =

        recommendedOrder > 150

            ? "High"

            : recommendedOrder > 50

            ? "Medium"

            : "Low";


    // =========================================================
    // RECOMMENDATION
    // =========================================================

    const recommendation =

        priority === "High"

            ? `Urgent: Order ${recommendedOrder} units immediately to prevent stockout.`

            : priority === "Medium"

            ? `Plan to order ${recommendedOrder} units in the next replenishment cycle.`

            : "Current inventory is sufficient. No immediate replenishment required.";


    // =========================================================
    // DEMAND LEVEL
    // =========================================================

    const demandLevel =

        predictionData?.predictedUnits > 250

            ? "High"

            : predictionData?.predictedUnits > 120

            ? "Medium"

            : "Low";


    // =========================================================
    // DEMAND PERCENTAGE
    // =========================================================

    const demandPercentage =

        predictionData

            ? Math.min(

                100,

                Math.round(

                    predictionData.predictedUnits / 100

                )

            )

            : 0;


    // =========================================================
    // CONFIDENCE COLOR
    // =========================================================

    const confidenceColor =

        predictionData?.confidence >= 95

            ? "bg-green-500"

            : predictionData?.confidence >= 90

            ? "bg-yellow-500"

            : "bg-red-500";


    // =========================================================
    // RESET
    // =========================================================

    const resetPrediction = () => {

        setInput("");

        setResult(null);

        setPredictionData(null);

        setSelectedProduct(null);

        setStock(null);

        setProducts([]);

        setShowSuggestions(false);

        setError("");

    };


    // =========================================================
    // PAGE
    // =========================================================

    return (

        <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">


            {/* ================================================= */}
            {/* PAGE HEADER */}
            {/* ================================================= */}

            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">


                <div>

                    <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">

                            <MdAutoGraph

                                size={28}

                                className="text-blue-600"

                            />

                        </div>


                        <div>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">

                                AI Demand Prediction

                            </h1>


                            <p className="mt-1 text-sm text-slate-500 md:text-base">

                                Forecast future demand and make
                                data-driven inventory decisions.

                            </p>

                        </div>

                    </div>

                </div>


                {/* MODEL STATUS */}

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">

                        <MdCheckCircle

                            size={21}

                            className="text-green-600"

                        />

                    </div>


                    <div>

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">

                            Forecast Engine

                        </p>

                        <p className="text-sm font-bold text-slate-700">

                            AI Model Ready

                        </p>

                    </div>

                </div>

            </div>


            {/* ================================================= */}
            {/* PREDICTION INPUT */}
            {/* ================================================= */}

            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">


                {/* SECTION HEADER */}

                <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">

                        <MdSearch

                            size={21}

                            className="text-blue-600"

                        />

                    </div>


                    <div>

                        <h2 className="text-lg font-bold text-slate-900">

                            Demand Forecast

                        </h2>

                        <p className="text-xs text-slate-500">

                            Select a product or category to generate
                            a demand prediction.

                        </p>

                    </div>

                </div>


                {/* FORM */}

                <form

                    onSubmit={handlePredict}

                    className="p-6"

                >

                    <div className="grid gap-4 lg:grid-cols-12">


                        {/* TYPE */}

                        <div className="lg:col-span-3">

                            <label

                                htmlFor="prediction-type"

                                className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"

                            >

                                Forecast Type

                            </label>


                            <select

                                id="prediction-type"

                                value={predictionType}

                                onChange={(e) => {

                                    setPredictionType(

                                        e.target.value

                                    );

                                    resetPrediction();

                                }}

                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"

                            >

                                <option value="product">

                                    Product

                                </option>

                                <option value="category">

                                    Category

                                </option>

                            </select>

                        </div>


                        {/* INPUT */}

                        <div className="relative lg:col-span-7">

                            <label

                                htmlFor="prediction-input"

                                className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"

                            >

                                {predictionType === "product"

                                    ? "Product Name"

                                    : "Category Name"}

                            </label>


                            <div className="relative">

                                <MdSearch

                                    size={20}

                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"

                                />


                                <input

                                    id="prediction-input"

                                    type="text"

                                    value={input}

                                    onChange={(e) => {

                                        setInput(e.target.value);

                                        fetchSuggestions(

                                            e.target.value

                                        );

                                    }}

                                    placeholder={

                                        predictionType === "product"

                                            ? "Search product..."

                                            : "Search category..."

                                    }

                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"

                                />

                            </div>


                            {/* SUGGESTIONS */}

                            {showSuggestions && (

                                <div className="absolute top-[76px]  left-0 right-0 top-[76px] z-30 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">


                                    {loadingProducts ? (

                                        <div className="flex items-center gap-3 p-4 text-sm text-slate-500">

                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />

                                            Searching...

                                        </div>

                                    ) : products.length === 0 ? (

                                        <div className="p-4 text-sm text-slate-500">

                                            No matching results found.

                                        </div>

                                    ) : (

                                        products.map((item) => (

                                            <button

                                                type="button"

                                                key={

                                                    item._id ||

                                                    item.category

                                                }

                                                onClick={() => {

                                                    if (

                                                        predictionType === "product"

                                                    ) {

                                                        setSelectedProduct(item);

                                                        setInput(

                                                            item.productName

                                                        );

                                                    } else {

                                                        setInput(

                                                            item.category

                                                        );

                                                    }

                                                    setShowSuggestions(false);

                                                }}

                                                className="block w-full border-b border-slate-100 px-4 py-3 text-left transition last:border-0 hover:bg-blue-50"

                                            >

                                                <div className="flex items-center gap-3">

                                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">

                                                        {predictionType === "product"

                                                            ? (

                                                                <MdInventory

                                                                    className="text-slate-500"

                                                                    size={18}

                                                                />

                                                            )

                                                            : (

                                                                <MdCategory

                                                                    className="text-slate-500"

                                                                    size={18}

                                                                />

                                                            )}

                                                    </div>


                                                    <div>

                                                        <p className="text-sm font-semibold text-slate-800">

                                                            {predictionType === "product"

                                                                ? item.productName

                                                                : item.category}

                                                        </p>


                                                        {predictionType === "product" && (

                                                            <p className="text-xs text-slate-500">

                                                                {item.category}

                                                                {" · "}

                                                                {item.brand}

                                                            </p>

                                                        )}

                                                    </div>

                                                </div>

                                            </button>

                                        ))

                                    )}

                                </div>

                            )}

                        </div>


                        {/* BUTTON */}

                        <div className="flex items-end gap-2 lg:col-span-2">

                            <button

                                type="submit"

                                disabled={loading}

                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"

                            >

                                {loading ? (

                                    <>

                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                                        Predicting...

                                    </>

                                ) : (

                                    <>

                                        <MdAutoGraph size={19} />

                                        Predict

                                    </>

                                )}

                            </button>


                            <button

                                type="button"

                                onClick={resetPrediction}

                                className="hidden rounded-xl border border-slate-200 bg-white p-3 text-slate-500 transition hover:bg-slate-50 lg:block"

                                title="Reset"

                            >

                                <MdRefresh size={20} />

                            </button>

                        </div>

                    </div>


                    {/* ERROR */}

                    {error && (

                        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

                            <MdWarning

                                size={20}

                                className="mt-0.5 shrink-0"

                            />

                            <span>

                                {error}

                            </span>

                        </div>

                    )}

                </form>

            </section>


            {/* ================================================= */}
            {/* PRODUCT INFORMATION */}
            {/* ================================================= */}

            {selectedProduct && (

                <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">


                    <div className="border-b border-slate-100 px-6 py-5">

                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">

                                <MdInventory

                                    size={21}

                                    className="text-slate-600"

                                />

                            </div>


                            <div>

                                <h2 className="text-lg font-bold text-slate-900">

                                    Product Information

                                </h2>

                                <p className="text-xs text-slate-500">

                                    Selected product details.

                                </p>

                            </div>

                        </div>

                    </div>


                    <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">


                        <InfoCard

                            icon={MdCategory}

                            title="Category"

                            value={selectedProduct.category || "-"}

                        />


                        <InfoCard

                            icon={MdBusiness}

                            title="Brand"

                            value={selectedProduct.brand || "-"}

                        />


                        <InfoCard

                            icon={MdCurrencyRupee}

                            title="Selling Price"

                            value={`₹${selectedProduct.sellingPrice || 0}`}

                            valueClass="text-green-600"

                        />


                        <InfoCard

                            icon={MdInventory}

                            title="Current Stock"

                            value={

                                stock?.currentStock ??

                                selectedProduct.currentStock ??

                                selectedProduct.CurrentStock ??

                                0

                            }

                            valueClass="text-blue-600"

                        />

                    </div>

                </section>

            )}


            {/* ================================================= */}
            {/* PREDICTION RESULTS */}
            {/* ================================================= */}

            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">


                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">

                            <MdAutoGraph

                                size={21}

                                className="text-blue-600"

                            />

                        </div>


                        <div>

                            <h2 className="text-lg font-bold text-slate-900">

                                Prediction Results

                            </h2>

                            <p className="text-xs text-slate-500">

                                AI-generated demand forecast metrics.

                            </p>

                        </div>

                    </div>


                    <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">

                        {predictionType} Forecast

                    </span>

                </div>


                <div className="p-6">


                    {result ? (

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">


                            {/* PREDICTED UNITS */}

                            <MetricCard

                                icon={MdTrendingUp}

                                title="Predicted Demand"

                                value={`${predictionData?.predictedUnits ?? predictedUnits} Units`}

                                subtitle="Forecasted units"

                                container="bg-blue-50"

                                iconBg="bg-blue-100"

                                iconColor="text-blue-600"

                                valueColor="text-blue-700"

                            />


                            {/* CONFIDENCE */}

                            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">

                                <div className="flex items-center justify-between">

                                    <div className="flex items-center gap-2">

                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100">

                                            <MdSpeed

                                                size={19}

                                                className="text-green-600"

                                            />

                                        </div>


                                        <p className="text-xs font-semibold text-slate-500">

                                            Forecast Confidence

                                        </p>

                                    </div>


                                    <p className="text-xl font-bold text-green-700">

                                        {predictionData?.confidence ?? 0}%

                                    </p>

                                </div>


                                <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">

                                    <div

                                        className={`h-full rounded-full transition-all ${confidenceColor}`}

                                        style={{

                                            width: `${predictionData?.confidence || 0}%`

                                        }}

                                    />

                                </div>

                            </div>


                            {/* DEMAND LEVEL */}

                            <MetricCard

                                icon={MdTrendingUp}

                                title="Demand Level"

                                value={demandLevel}

                                subtitle={`${demandPercentage}% demand index`}

                                container="bg-orange-50"

                                iconBg="bg-orange-100"

                                iconColor="text-orange-600"

                                valueColor="text-orange-700"

                            />


                            {/* TREND */}

                            <MetricCard

                                icon={MdTrendingUp}

                                title="Demand Trend"

                                value={predictionData?.trend || "-"}

                                subtitle="Compared with current stock"

                                container="bg-yellow-50"

                                iconBg="bg-yellow-100"

                                iconColor="text-yellow-600"

                                valueColor="text-yellow-700"

                            />


                            {/* PEAK MONTH */}

                            <MetricCard

                                icon={MdCalendarMonth}

                                title="Peak Month"

                                value={predictionData?.peakMonth || "-"}

                                subtitle="Highest historical demand"

                                container="bg-purple-50"

                                iconBg="bg-purple-100"

                                iconColor="text-purple-600"

                                valueColor="text-purple-700"

                            />


                            {/* REVENUE */}

                            <MetricCard

                                icon={MdCurrencyRupee}

                                title="Expected Revenue"

                                value={`₹${predictionData?.expectedRevenue ?? 0}`}

                                subtitle="Based on predicted demand"

                                container="bg-green-50"

                                iconBg="bg-green-100"

                                iconColor="text-green-600"

                                valueColor="text-green-700"

                            />

                        </div>

                    ) : (

                        <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center">

                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">

                                <MdAutoGraph

                                    size={30}

                                    className="text-blue-600"

                                />

                            </div>


                            <h3 className="text-base font-bold text-slate-800">

                                No Forecast Generated

                            </h3>


                            <p className="mt-1 max-w-md text-sm text-slate-500">

                                Select a product or category above
                                and click Predict to generate
                                the demand forecast.

                            </p>

                        </div>

                    )}

                </div>

            </section>


            {/* ================================================= */}
            {/* AI INVENTORY ADVISOR */}
            {/* ================================================= */}

            {stock && predictionData && (

                <section className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-lg shadow-blue-100/40">


                    {/* ADVISOR HEADER */}

                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 md:flex-row md:items-center">


                        <div className="flex items-center gap-3">

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">

                                <MdShoppingCart

                                    size={23}

                                    className="text-blue-600"

                                />

                            </div>


                            <div>

                                <h2 className="text-lg font-bold text-slate-900">

                                    AI Inventory Advisor

                                </h2>

                                <p className="text-xs text-slate-500">

                                    Recommended replenishment based
                                    on predicted demand and stock.

                                </p>

                            </div>

                        </div>


                        <span

                            className={`w-fit rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider ${

                                priority === "High"

                                    ? "bg-red-100 text-red-700"

                                    : priority === "Medium"

                                    ? "bg-yellow-100 text-yellow-700"

                                    : "bg-green-100 text-green-700"

                            }`}

                        >

                            {priority} Priority

                        </span>

                    </div>


                    {/* ADVISOR METRICS */}

                    <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">


                        <AdvisorCard

                            title="Current Stock"

                            value={stock.currentStock}

                            subtitle="Units available"

                        />


                        <AdvisorCard

                            title="Predicted Demand"

                            value={predictionData.predictedUnits}

                            subtitle="Expected demand"

                        />


                        <AdvisorCard

                            title="Safety Stock"

                            value={safetyStock}

                            subtitle="Minimum buffer"

                        />


                        <AdvisorCard

                            title="Recommended Order"

                            value={`${recommendedOrder} Units`}

                            subtitle="Suggested replenishment"

                            highlight

                        />

                    </div>


                    {/* RECOMMENDATION */}

                    <div className="mx-6 mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">


                        <div className="flex items-start gap-3">

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white">

                                {priority === "High" ? (

                                    <MdWarning

                                        size={20}

                                        className="text-red-600"

                                    />

                                ) : (

                                    <MdCheckCircle

                                        size={20}

                                        className="text-green-600"

                                    />

                                )}

                            </div>


                            <div>

                                <h3 className="text-sm font-bold text-slate-800">

                                    Inventory Recommendation

                                </h3>


                                <p className="mt-1 text-sm leading-6 text-slate-600">

                                    {recommendation}

                                </p>

                            </div>

                        </div>

                    </div>

                </section>

            )}

        </div>

    );

}


// =============================================================
// INFO CARD
// =============================================================

function InfoCard({

    icon: Icon,

    title,

    value,

    valueClass = "text-slate-800"

}) {

    return (

        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">

            <div className="mb-3 flex items-center gap-2">

                <Icon

                    size={18}

                    className="text-slate-400"

                />

                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">

                    {title}

                </p>

            </div>


            <p className={`text-lg font-bold ${valueClass}`}>

                {value}

            </p>

        </div>

    );

}


// =============================================================
// METRIC CARD
// =============================================================

function MetricCard({

    icon: Icon,

    title,

    value,

    subtitle,

    container,

    iconBg,

    iconColor,

    valueColor

}) {

    return (

        <div className={`rounded-2xl p-5 ${container}`}>

            <div className="flex items-start justify-between gap-3">


                <div>

                    <p className="text-xs font-semibold text-slate-500">

                        {title}

                    </p>


                    <h3 className={`mt-2 text-2xl font-bold ${valueColor}`}>

                        {value}

                    </h3>


                    <p className="mt-1 text-xs text-slate-500">

                        {subtitle}

                    </p>

                </div>


                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>

                    <Icon

                        size={21}

                        className={iconColor}

                    />

                </div>

            </div>

        </div>

    );

}


// =============================================================
// ADVISOR CARD
// =============================================================

function AdvisorCard({

    title,

    value,

    subtitle,

    highlight = false

}) {

    return (

        <div className={`rounded-2xl border p-5 ${

            highlight

                ? "border-blue-200 bg-blue-50"

                : "border-slate-100 bg-slate-50"

        }`}>

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">

                {title}

            </p>


            <h3 className={`mt-2 text-2xl font-bold ${

                highlight

                    ? "text-blue-700"

                    : "text-slate-800"

            }`}>

                {value}

            </h3>


            <p className="mt-1 text-xs text-slate-500">

                {subtitle}

            </p>

        </div>

    );

}


export default ProductPrediction;