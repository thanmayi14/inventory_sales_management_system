import { useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/Loader/Loader";
import { formatCurrency } from "../../utils/helpers";
import "./Dashboard.css";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [monthlyData, setMonthlyData] = useState([]);
  const [topSelling, setTopSelling] = useState([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const today = new Date();
        const startDate = `${today.getFullYear()}-01-01`;
        const endDate = [
          today.getFullYear(),
          String(today.getMonth() + 1).padStart(2, "0"),
          String(today.getDate()).padStart(2, "0"),
        ].join("-");

        const [
  salesResponse,
  stockResponse,
  monthlyResponse,
  topSellingResponse,
] = await Promise.all([
  api.get("/reports/sales-summary", {
    params: { startDate, endDate },
  }),
  api.get("/reports/low-stock"),
  api.get("/reports/monthly-sales-purchases", {
    params: { startDate, endDate },
  }),
  api.get("/reports/top-selling-products", {
    params: { startDate, endDate, limit: 5 },
  }),
]);

setSummary(salesResponse.data.data);
setLowStock(stockResponse.data.data ?? []);
// Convert API rows into one grouped-bar entry per month
const monthMap = {};

(monthlyResponse.data.data ?? []).forEach((item) => {
  const month = item.month;

  if (!monthMap[month]) {
    monthMap[month] = {
      month,
      sales: 0,
      purchases: 0,
    };
  }

  monthMap[month][item.type] = Number(item.total ?? 0);
});

setMonthlyData(
  Object.values(monthMap).sort((a, b) =>
    a.month.localeCompare(b.month)
  )
);

setTopSelling(topSellingResponse.data.data ?? []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load dashboard data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your Inventory Sales Management System.</p>
        </div>
      </div>

      {error && <p className="page-error">{error}</p>}

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Sales</h3>
          <p>{summary?.total_sales ?? 0}</p>
        </div>

        <div className="stat-card">
          <h3>Total Revenue</h3>
          <p>{formatCurrency(Number(summary?.total_revenue ?? 0))}</p>
        </div>

        <div className="stat-card">
          <h3>Average Sale</h3>
          <p>
            {formatCurrency(
              Number(summary?.average_sale_amount ?? 0)
            )}
          </p>
        </div>

        <div className="stat-card">
          <h3>Low-Stock Products</h3>
          <p>{lowStock.length}</p>
        </div>
      </div>
      <div className="dashboard-charts">
  <section className="dashboard-section chart-section">
    <h2>Sales & Purchases</h2>

    {monthlyData.length === 0 ? (
      <p>No sales or purchase data found for this period.</p>
    ) : (
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
            />
            <Legend />
            <Bar
              dataKey="sales"
              name="Sales"
              fill="#4776e6"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="purchases"
              name="Purchases"
              fill="#a5b4fc"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )}
  </section>

  <section className="dashboard-section chart-section">
    <h2>Top Selling Products</h2>

    {topSelling.length === 0 ? (
      <p>No sales data found for this period.</p>
    ) : (
      <div className="table-wrapper">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Sold</th>
              <th>Remaining</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {topSelling.map((product) => (
              <tr key={product.product_id}>
                <td>{product.product_name}</td>
                <td>{product.total_quantity_sold}</td>
                <td>{product.stock_quantity}</td>
                <td>{formatCurrency(Number(product.unit_price))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
</div>
      <section className="dashboard-section">
        <h2>Products Requiring Restock</h2>

        {lowStock.length === 0 ? (
          <p>No low-stock products found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Stock Quantity</th>
                  <th>Reorder Level</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((product) => (
                  <tr key={product.product_id}>
                    <td>{product.product_name}</td>
                    <td>{product.sku || "—"}</td>
                    <td>{product.stock_quantity}</td>
                    <td>{product.reorder_level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;