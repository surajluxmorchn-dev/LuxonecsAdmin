import { useEffect, useMemo, useState } from "react";
import { getReviews } from "../../../../API/reviews.js";
import FiltersBar from "./Filtersbar";
import ReviewsTable from "./Reviewstable";
import StatsCards from "./Statscards";
import initialData from "./data/reviews.json";
import "./ReviewsDashboard.css";

// Convert frontend category values to backend values
const CATEGORY_MAP = {
  Dining: "DINING",
  Events: "EVENT",
  Stores: "STORE",
  Activities: "ACTIVITIES",
  Play: "PLAY",
};

// Convert backend category values to frontend values
const REVERSE_CATEGORY_MAP = {
  DINING: "Dining",
  EVENT: "Events",
  EVENTS: "Events",
  STORE: "Stores",
  STORES: "Stores",
  ACTIVITIES: "Activities",
  PLAY: "Play",
};

// Convert backend status to frontend display format
const formatStatus = (status) => {
  if (!status) return "";

  return status.charAt(0).toUpperCase() +
    status.slice(1).toLowerCase();
};

// Format date as yyyy-MM-dd using local browser date
const formatDateForApi = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Calculate backend date filters
function getDateParameters(range, selectedDate, selectedMonth) {
  if (range === "All") return {};

  if (range === "specific-date" && selectedDate) {
    return {
      startDate: selectedDate,
      endDate: selectedDate,
    };
  }

  if (range === "specific-month" && selectedMonth) {
    const [year, month] = selectedMonth.split("-").map(Number);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    return {
      startDate: formatDateForApi(startDate),
      endDate: formatDateForApi(endDate),
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (range === "today") {
    const date = formatDateForApi(today);

    return {
      startDate: date,
      endDate: date,
    };
  }

  if (range === "week") {
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    return {
      startDate: formatDateForApi(startOfWeek),
      endDate: formatDateForApi(today),
    };
  }

  if (range === "month") {
    const startOfMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );

    return {
      startDate: formatDateForApi(startOfMonth),
      endDate: formatDateForApi(today),
    };
  }

  return {};
}

// Convert backend review response to existing frontend structure
function mapBackendReview(review) {
  const createdAt = review.createdAt
    ? new Date(review.createdAt)
    : null;

  const validDate =
    createdAt && !Number.isNaN(createdAt.getTime());

  const userName = review.userName || "Unknown User";

  return {
    id: review.reviewId,
    category:
      REVERSE_CATEGORY_MAP[
        (review.category || "").toUpperCase()
      ] || review.category || "",

    user: {
      name: userName,
      username: "",
      avatar: "",
    },

    event: review.categoryName || "",
    rating: Number(review.rating || 0),
    textReview: review.reviewComment || "",

    date: validDate
      ? createdAt.toLocaleDateString()
      : "",

    time: validDate
      ? createdAt.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "",

    status: formatStatus(review.status),
  };
}

export default function ReviewsDashboard({ email }) {
  const [reviews, setReviews] = useState(initialData.reviews);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRange, setDateRange] = useState("All");

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  const [apiAvailable, setApiAvailable] = useState(false);
  const [loading, setLoading] = useState(false);

  const [dashboardData, setDashboardData] = useState(null);
  const [totalRecords, setTotalRecords] = useState(
    initialData.reviews.length
  );

  // Prepare backend API parameters
  const apiParams = useMemo(() => {
    const params = {
      page: 0,
      size: 100,
    };

    if (search.trim()) {
      params.search = search.trim();
    }

    if (categoryFilter !== "All") {
      params.category = CATEGORY_MAP[categoryFilter];
    }

    if (ratingFilter !== "All") {
      params.rating = Number(ratingFilter);
    }

    if (statusFilter !== "All") {
      params.status = statusFilter.toUpperCase();
    }

    Object.assign(
      params,
      getDateParameters(
        dateRange,
        selectedDate,
        selectedMonth
      )
    );

    return params;
  }, [
    search,
    categoryFilter,
    ratingFilter,
    statusFilter,
    dateRange,
    selectedDate,
    selectedMonth,
  ]);

  // Fetch reviews from backend whenever filters change
  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const response = await getReviews(apiParams);

        if (!active) return;

        const records = Array.isArray(response)
          ? response
          : response?.reviews || [];

        const mappedReviews = records.map(mapBackendReview);

        setReviews(mappedReviews);

        setDashboardData(response?.dashboard || null);

        setTotalRecords(
          response?.totalElements ?? mappedReviews.length
        );

        setApiAvailable(true);
      } catch (error) {
        if (!active) return;

        console.error("Failed to fetch reviews:", error);

        setApiAvailable(false);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [apiParams]);

  // Reviews are already filtered by the backend
  const matchingReviews = useMemo(() => reviews, [reviews]);

  // Calculate average rating from returned records
  const averageRating = matchingReviews.length
    ? matchingReviews.reduce(
        (sum, review) => sum + review.rating,
        0
      ) / matchingReviews.length
    : 0;

  const pendingReviews = dashboardData?.pendingReviews ??
    reviews.filter(
      (review) => review.status === "Pending"
    ).length;

  return (
    <main className="reviews-dashboard">
      <header className="reviews-heading">
        <div>
          <p className="reviews-eyebrow">
            ADMIN PORTAL / REVIEWS &amp; RATINGS
          </p>

          <h1>Reviews &amp; Ratings</h1>

          <p>Review customer feedback and ratings.</p>
        </div>

        <span className="reviews-account">{email}</span>
      </header>

      <FiltersBar
        search={search}
        setSearch={setSearch}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        ratingFilter={ratingFilter}
        setRatingFilter={setRatingFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        dateRange={dateRange}
        setDateRange={setDateRange}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
      />

      <StatsCards
        reviews={matchingReviews}
        totalReviews={totalRecords}
        pendingReviews={pendingReviews}
        averageRating={averageRating}
        totalReviewsChange={initialData.stats.totalReviewsChange}
        ratingFilter={ratingFilter}
        onRatingSelect={setRatingFilter}
        dashboardData={dashboardData}
      />

      <section
        className="reviews-results"
        aria-label="Reviews list"
      >
        <div className="reviews-results-heading">
          <h2>Reviews &amp; Ratings</h2>

          <span>
            {totalRecords} reviews
          </span>
        </div>

        <ReviewsTable reviews={matchingReviews} />
      </section>

      {loading && (
        <p className="reviews-data-note">
          Loading reviews...
        </p>
      )}

      {!apiAvailable && !loading && (
        <p className="reviews-data-note">
          Showing sample data. Reviews API is unavailable.
        </p>
      )}
    </main>
  );
}