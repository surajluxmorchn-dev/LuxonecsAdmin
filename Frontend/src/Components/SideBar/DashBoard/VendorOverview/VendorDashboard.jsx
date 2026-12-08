
import { useState } from "react";
import Navbar from "../../../NavBar/Navbar/navbar.jsx";
import "./VendorDashboard.css";
import { dashboardCategories } from "../managementData.js";

// Dashboard data
const dashboardData = {
  "7 days": {
    total: "14",
    newVendors: "1",
    activeVendors: "10",
    pending: "2",
    growth: "2.1%",
    categories: [
      { name: "Catering", value: 3, percent: 86 },
      { name: "Decor", value: 2, percent: 46 },
      { name: "Photography", value: 1, percent: 57 },
      { name: "Venues", value: 2, percent: 41 },
      { name: "Music and DJ", value: 1, percent: 52 },
      { name: "Others", value: 1, percent: 35 },
    ],
    cities: [
      { name: "Chennai", value: 3 },
      { name: "Bengaluru", value: 2 },
      { name: "Hyderabad", value: 2 },
      { name: "Coimbatore", value: 2 },
      { name: "Madurai", value: 1 },
    ],
    statuses: [
      { name: "Approved and active", value: 10, percent: 78 },
      { name: "Inactive", value: 2, percent: 36 },
      { name: "Pending approval", value: 2, percent: 25 },
      { name: "Suspended", value: 0, percent: 0 },
    ],
  },

  "30 days": {
    total: "14",
    newVendors: "3",
    activeVendors: "10",
    pending: "2",
    growth: "5.4%",
    categories: [
      { name: "Catering", value: 3, percent: 86 },
      { name: "Decor", value: 2, percent: 46 },
      { name: "Photography", value: 1, percent: 57 },
      { name: "Venues", value: 2, percent: 41 },
      { name: "Music and DJ", value: 1, percent: 52 },
      { name: "Others", value: 1, percent: 35 },
    ],
    cities: [
      { name: "Chennai", value: 3 },
      { name: "Bengaluru", value: 2 },
      { name: "Hyderabad", value: 2 },
      { name: "Coimbatore", value: 2 },
      { name: "Madurai", value: 1 },
    ],
    statuses: [
      { name: "Approved and active", value: 10, percent: 78 },
      { name: "Inactive", value: 2, percent: 36 },
      { name: "Pending approval", value: 2, percent: 25 },
      { name: "Suspended", value: 0, percent: 0 },
    ],
  },

  "90 days": {
    total: "14",
    newVendors: "8",
    activeVendors: "10",
    pending: "2",
    growth: "8.7%",
    categories: [
      { name: "Catering", value: 3, percent: 86 },
      { name: "Decor", value: 2, percent: 46 },
      { name: "Photography", value: 1, percent: 57 },
      { name: "Venues", value: 2, percent: 41 },
      { name: "Music and DJ", value: 1, percent: 52 },
      { name: "Others", value: 1, percent: 35 },
    ],
    cities: [
      { name: "Chennai", value: 3 },
      { name: "Bengaluru", value: 2 },
      { name: "Hyderabad", value: 2 },
      { name: "Coimbatore", value: 2 },
      { name: "Madurai", value: 1 },
    ],
    statuses: [
      { name: "Approved and active", value: 10, percent: 78 },
      { name: "Inactive", value: 2, percent: 36 },
      { name: "Pending approval", value: 2, percent: 25 },
      { name: "Suspended", value: 0, percent: 0 },
    ],
  },
};

// Compound Dashboard Component
function Dashboard({ children }) {
  return <div className="vendor-dashboard">{children}</div>;
}

// Page title and date filter
Dashboard.Title = function Title({ period, setPeriod }) {
  return (
    <div className="vd-title-section">
      <div>
        <h1>Total Vendors Overview</h1>
        <p>Total number of approved and active vendors</p>
      </div>

      <div className="period-filter">
        {["7 days", "30 days", "90 days"].map((item) => (
          <button
            type="button"
            key={item}
            className={period === item ? "selected" : ""}
            aria-pressed={period === item}
            onClick={() => setPeriod(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};

// Vendor category overview
Dashboard.VendorOverview = function VendorOverview({ data, search, period }) {
  const filteredCategories = data.categories.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="vendor-overview panel">
      <div className="overview-heading">
        <div>
          <h3>Total Vendors</h3>
          <h2>{data.total}</h2>
        </div>
        <span className="growth-badge">
          ▲ {data.growth} vs. previous {period}
        </span>
      </div>

      <h4>Vendors by category</h4>

      <div className="category-list">
        {filteredCategories.length > 0 ? (
          filteredCategories.map((item, index) => (
            <div className="category-row" key={item.name}>
              <span className="category-name">{item.name}</span>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${item.percent}%`, "--chart-index": index }}
                />
              </div>
              <strong>{item.value}</strong>
            </div>
          ))
        ) : (
          <p className="no-results">No matching categories found.</p>
        )}
      </div>
    </section>
  );
};

// KPI Cards
Dashboard.Stats = function Stats({ data }) {
  const stats = [
    { title: "New Vendors", value: data.newVendors },
    { title: "Active vendors", value: data.activeVendors },
    { title: "Pending approvals", value: data.pending },
  ];

  return (
    <section className="stats-grid">
      {stats.map((item) => (
        <div className="stat-card" key={item.title}>
          <h3>{item.title}</h3>
          <h2>{item.value}</h2>
        </div>
      ))}
    </section>
  );
};

// City bar chart
Dashboard.CityChart = function CityChart({ cities }) {
  const maxValue = Math.max(...cities.map((city) => city.value));

  return (
    <section className="chart-panel panel">
      <h3>Approved and active vendors by city</h3>

      <div className="city-chart">
        {cities.map((city, index) => (
          <div className="city-column" key={city.name}>
            <strong className="city-value">{city.value}</strong>

            <div className="city-bar-area">
              <div
                className="city-bar"
                style={{
                  height: `${(city.value / maxValue) * 100}%`,
                  "--bar-index": index,
                }}
                title={`${city.name}: ${city.value}`}
              />
            </div>

            <span>{city.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

// Vendor status chart
Dashboard.StatusChart = function StatusChart({ statuses }) {
  return (
    <section className="chart-panel status-panel panel">
      <h3>All vendors by status</h3>

      <div className="status-chart">
        {statuses.map((item, index) => (
          <div className="status-item" key={item.name}>
            <span>{item.name}</span>

            <div className="status-progress-row">
              <div className="status-track">
                <div
                  className="status-fill"
                  style={{ width: `${item.percent}%`, "--chart-index": index }}
                />
              </div>

              <strong>{item.value.toLocaleString("en-IN")}</strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// Main Application
export default function VendorDashboard({
  email = "",
  onSelectCategory,
  onLogout,
}) {
  const [period, setPeriod] = useState("7 days");
  const [search, setSearch] = useState("");

  const data = dashboardData[period];

  return (
    <Dashboard>
      <Navbar
        email={email}
        categories={dashboardCategories}
        activeCategory="Total Vendors"
        searchValue={search}
        suggestions={[
          ...dashboardCategories,
          ...data.categories.map((category) => category.name),
        ]}
        onSearchChange={setSearch}
        onSelectCategory={onSelectCategory}
        onLogout={onLogout}
      />

      <main className="vd-main">
        <Dashboard.Title
          period={period}
          setPeriod={setPeriod}
        />

        <Dashboard.VendorOverview
          key={period}
          data={data}
          search={search}
          period={period}
        />

        <Dashboard.Stats data={data} />

        <div className="charts-grid">
          <Dashboard.CityChart key={period} cities={data.cities} />
          <Dashboard.StatusChart key={period} statuses={data.statuses} />
        </div>
      </main>
    </Dashboard>
  );
}
