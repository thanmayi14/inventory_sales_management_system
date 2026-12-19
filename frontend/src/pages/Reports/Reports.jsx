import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import { formatCurrency } from "../../utils/helpers";
import "./Reports.css";

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getYearStart() {
  return `${new Date().getFullYear()}-01-01`;
}

function formatMonth(month) {
  if (!month) return "—";

  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year, monthNumber - 1, 1).toLocaleDateString(
    undefined,
    { month: "short", year: "2-digit" }
  );
}
function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}
function Reports() {
  const [startDate, setStartDate] = useState(getYearStart);
  const [endDate, setEndDate] = useState(getToday);
  const [summary, setSummary] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestErrors, setRequestErrors] = useState([]);

  useEffect(() => {
    let active = true;

    async function fetchReports() {
      if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
  setError("Please select valid start and end dates.");
  setSummary(null);
  setMonthlyData([]);
  setTopProducts([]);
  setLoading(false);
  return;
}

if (startDate > endDate) {
  setError("Start date cannot be later than end date.");
  setSummary(null);
  setMonthlyData([]);
  setTopProducts([]);
  setLoading(false);
  return;
}

if (endDate > getToday()) {
  setError("Report end date cannot be in the future.");
  setSummary(null);
  setMonthlyData([]);
  setTopProducts([]);
  setLoading(false);
  return;
}

      setLoading(true);
      setError("");
      setRequestErrors([]);

      const params = { startDate, endDate };

      const requests = [
        {
          name: "Sales summary",
          run: () => api.get("/reports/sales-summary", { params }),
          save: (response) =>
            setSummary(response.data.data ?? null),
        },
        {
          name: "Monthly sales and purchases",
          run: () =>
            api.get("/reports/monthly-sales-purchases", { params }),
          save: (response) =>
            setMonthlyData(response.data.data ?? []),
        },
        {
          name: "Top-selling products",
          run: () =>
            api.get("/reports/top-selling-products", {
              params: { ...params, limit: 10 },
            }),
          save: (response) =>
            setTopProducts(response.data.data ?? []),
        },
        {
          name: "Low-stock products",
          run: () => api.get("/reports/low-stock"),
          save: (response) =>
            setLowStock(response.data.data ?? []),
        },
      ];

      try {
        const results = await Promise.allSettled(
          requests.map((request) => request.run())
        );

        if (!active) return;

        const failures = [];

        results.forEach((result, index) => {
          if (result.status === "fulfilled") {
            requests[index].save(result.value);
          } else {
            failures.push(
              `${requests[index].name}: ${
                result.reason?.response?.data?.message ||
                result.reason?.message ||
                "Request failed"
              }`
            );
          }
        });

        setRequestErrors(failures);
      } catch {
        if (active) {
          setError("Failed to load reports. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchReports();

    return () => {
      active = false;
    };
  }, [startDate, endDate]);

  // Combine the sales and purchase rows for each month.
  const monthlyChartData = useMemo(() => {
    const grouped = {};

    monthlyData.forEach((row) => {
      if (!row.month) return;

      if (!grouped[row.month]) {
        grouped[row.month] = {
          month: row.month,
          sales: 0,
          purchases: 0,
        };
      }

      if (row.type === "sales") {
        grouped[row.month].sales += Number(row.total ?? 0);
      } else if (row.type === "purchases") {
        grouped[row.month].purchases += Number(row.total ?? 0);
      }
    });

    return Object.values(grouped).sort((a, b) =>
      a.month.localeCompare(b.month)
    );
  }, [monthlyData]);

  const chartMax = Math.max(
    1,
    ...monthlyChartData.flatMap((item) => [
      item.sales,
      item.purchases,
    ])
  );

  const salesColumns = [
    { key: "product_name", label: "Product" },
    {
      key: "sku",
      label: "SKU",
      render: (value) => value || "—",
    },
    {
      key: "total_quantity_sold",
      label: "Quantity Sold",
    },
    {
      key: "total_revenue",
      label: "Revenue",
      render: (value) => formatCurrency(Number(value ?? 0)),
    },
  ];

  const stockColumns = [
    { key: "product_name", label: "Product" },
    {
      key: "sku",
      label: "SKU",
      render: (value) => value || "—",
    },
    { key: "stock_quantity", label: "Current Stock" },
    { key: "reorder_level", label: "Reorder Level" },
  ];

  return (
    <section className="page-container reports-page">
      <div className="page-heading">
        <div>
          <h1>Sales &amp; Inventory Reports</h1>
          <p>
            Review sales performance, purchasing activity, and stock levels.
          </p>
        </div>
      </div>

      <div className="report-filters">
        <label>
          Start Date
          <input
            type="date"
            value={startDate}
            max={endDate || getToday()}
            onChange={(event) => setStartDate(event.target.value)}
          />
        </label>

        <label>
          End Date
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            max={getToday()}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </label>
      </div>

      {error && (
        <div className="page-error" role="alert">
          {error}
        </div>
      )}

      {requestErrors.length > 0 && (
        <div className="report-warning" role="alert">
          <strong>Some reports could not be loaded:</strong>
          <ul>
            {requestErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="report-summary">
        <article className="report-summary-card">
          <h3>Total Sales</h3>
          <p>{Number(summary?.total_sales ?? 0).toLocaleString()}</p>
          <span>Transactions in selected period</span>
        </article>

        <article className="report-summary-card">
          <h3>Total Revenue</h3>
          <p>
            {formatCurrency(Number(summary?.total_revenue ?? 0))}
          </p>
          <span>Sales revenue in selected period</span>
        </article>

        <article className="report-summary-card">
          <h3>Average Sale</h3>
          <p>
            {formatCurrency(
              Number(summary?.average_sale_amount ?? 0)
            )}
          </p>
          <span>Average value per transaction</span>
        </article>
      </div>

      <section className="report-section">
        <div className="report-section-heading">
          <div>
            <h2>Monthly Sales vs. Purchases</h2>
            <p>Compare sales revenue and purchase totals by month.</p>
          </div>

          <div className="report-legend">
            <span>
              <i className="legend-dot sales-dot" />
              Sales
            </span>
            <span>
              <i className="legend-dot purchases-dot" />
              Purchases
            </span>
          </div>
        </div>

        {loading && monthlyChartData.length === 0 ? (
          <p className="report-message">Loading monthly report...</p>
        ) : monthlyChartData.length === 0 ? (
          <p className="report-message">
            No sales or purchases found for this date range.
          </p>
        ) : (
          <div
            className="monthly-chart"
            role="img"
            aria-label="Monthly comparison chart of sales and purchases"
          >
            {monthlyChartData.map((item) => {
              const salesHeight =
                item.sales > 0
                  ? Math.max((item.sales / chartMax) * 100, 2)
                  : 0;

              const purchasesHeight =
                item.purchases > 0
                  ? Math.max((item.purchases / chartMax) * 100, 2)
                  : 0;

              return (
                <div className="chart-month" key={item.month}>
                  <div className="chart-bars">
                    <div className="chart-bar-column">
                      <span className="chart-value">
                        {formatCurrency(item.sales)}
                      </span>
                      <div className="chart-bar-track">
                        <div
                          className="chart-bar sales-bar"
                          style={{ height: `${salesHeight}%` }}
                          title={`Sales: ${formatCurrency(item.sales)}`}
                        />
                      </div>
                    </div>

                    <div className="chart-bar-column">
                      <span className="chart-value">
                        {formatCurrency(item.purchases)}
                      </span>
                      <div className="chart-bar-track">
                        <div
                          className="chart-bar purchases-bar"
                          style={{ height: `${purchasesHeight}%` }}
                          title={`Purchases: ${formatCurrency(item.purchases)}`}
                        />
                      </div>
                    </div>
                  </div>

                  <span className="chart-month-label">
                    {formatMonth(item.month)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="report-section">
        <div className="report-section-heading">
          <div>
            <h2>Top-Selling Products</h2>
            <p>Ranked by quantity sold in the selected period.</p>
          </div>
        </div>

        <DataTable
          columns={salesColumns}
          data={topProducts}
          loading={loading}
          rowKey="product_id"
          emptyMessage="No sales found for this date range."
        />
      </section>

      <section className="report-section">
        <div className="report-section-heading">
          <div>
            <h2>Low-Stock Products</h2>
            <p>Products at or below their configured reorder level.</p>
          </div>
        </div>

        <DataTable
          columns={stockColumns}
          data={lowStock}
          loading={loading}
          rowKey="product_id"
          emptyMessage="No products currently need restocking."
        />
      </section>
    </section>
  );
}

export default Reports;