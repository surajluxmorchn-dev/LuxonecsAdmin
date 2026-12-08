import { useState, useMemo, useEffect } from 'react';
import './VendorPerformance.css';
import Header from './Header/Header';
import FilterBar from './FilterBar/FilterBar';
import StatCards from './StatCards/StatCards';
import TrendChart from './TrendChart/TrendChart';
import RatingBreakdown from './RatingBreakdown/RatingBreakdown';
import VendorLeaderboard from './VendorLeaderboard/VendorLeaderboard';
import vendorPerformanceData from './data/vendorPerformanceData.json';
import { getVendorPerformanceDashboard } from '../../../../API/vendorPerformanceApi.js';

const periodValues = {
  '7 days': '7D',
  '30 days': '30D',
  '90 days': '90D',
  Year: 'YEAR'
};

const categoryValues = {
  Events: 'EVENTS',
  Play: 'PLAY',
  Activity: 'ACTIVITY',
  Dining: 'DINING',
  Store: 'STORE'
};

const formatEarnings = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const mapPerformanceVendor = (vendor) => ({
  id: `${vendor.vendorId}|${vendor.category}`,
  vendorId: vendor.vendorId,
  apiCategory: vendor.category,
  name: vendor.vendorName || vendor.businessName || vendor.vendorId,
  category: vendor.category ? vendor.category[0] + vendor.category.slice(1).toLowerCase() : 'Vendor',
  rating: Number(vendor.averageRating || 0),
  reviewsCount: Number(vendor.totalReviews || 0),
  bookings: Number(vendor.totalBookings || 0),
  fulfillmentRate: Number(vendor.fulfillmentRate || 0),
  cancelledRate: Number(vendor.cancellationRate || 0),
  earnings: formatEarnings(vendor.totalEarnings),
  earningsRaw: Number(vendor.totalEarnings || 0),
  momGrowth: Number(vendor.earningsGrowthPercentage || 0),
  status: (vendor.performanceStatus || 'Unclassified').replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase()),
  barColor: '#1b4332'
});

export default function VendorPerformance() {
  const [data, setData] = useState(vendorPerformanceData);
  const [period, setPeriod] = useState('7 days');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMetric, setActiveMetric] = useState('Earnings');
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [leaderboardPage, setLeaderboardPage] = useState(1);
  const [serverStats, setServerStats] = useState(null);
  const [serverTrends, setServerTrends] = useState([]);
  const [serverReviews, setServerReviews] = useState(null);
  const [apiError, setApiError] = useState('');

  const periods = ['7 days', '30 days', '90 days', 'Year'];
  const periodKey = period === 'Year' ? 'This year' : period;
  const categories = [
    'All',
    'Events',
    'Play',
    'Activity',
    'Dining',
    'Store'
  ];

  useEffect(() => {
    let isMounted = true;
    const [selectedApiVendorId, selectedApiCategory] = selectedVendorId
      ? selectedVendorId.split('|')
      : [];
    const params = {
      period: periodValues[period],
      ...(period === 'Year' ? { year: Number(selectedYear) } : {}),
      ...(selectedVendorId
        ? { vendorId: selectedApiVendorId, category: selectedApiCategory }
        : category !== 'All'
          ? { category: categoryValues[category] }
          : {}),
      ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
    };

    getVendorPerformanceDashboard(params)
      .then((result) => {
        if (!Array.isArray(result.vendors)) {
          throw new Error('Vendor performance response has an invalid format.');
        }
        if (!isMounted) return;
        setData((previous) => ({
          ...previous,
          vendors: result.vendors.map(mapPerformanceVendor)
        }));
        setServerStats(result.summary);
        setServerTrends(Array.isArray(result.trends) ? result.trends : []);
        setServerReviews(Array.isArray(result.ratingBreakdown) ? result.ratingBreakdown : []);
        setApiError('');
      })
      .catch((error) => {
        console.error('Unable to load vendor performance data.', error);
        if (isMounted) {
          setApiError(error.response?.data?.message || error.message || 'Unable to load vendor performance data.');
        }
      });
    return () => {
      isMounted = false;
    };
  }, [period, selectedYear, category, searchQuery, selectedVendorId]);

  const vendors = useMemo(() => data.vendors || [], [data.vendors]);
  const periodLabels = useMemo(() => data.periodLabels || {}, [data.periodLabels]);
  const aggregateData = useMemo(() => data.aggregateData || {}, [data.aggregateData]);

  // Active selected vendor derived from vendor data
  const selectedVendor = useMemo(() => {
    if (!selectedVendorId) return null;
    return vendors.find((v) => v.id === selectedVendorId) || null;
  }, [vendors, selectedVendorId]);

  // Filter vendors based on Category and Search Query
  const filteredVendors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return vendors.filter((v) => {
      const matchesCat = category === 'All' || v.category === category;
      const matchesSearch =
        v.name.toLowerCase().includes(query) ||
        v.category.toLowerCase().includes(query) ||
        (v.vendorId || v.id).toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [vendors, category, searchQuery]);

  // Handle vendor row selection
  const handleSelectVendor = (vendor) => {
    setLeaderboardPage(1);
    setSelectedVendorId((prevId) => (prevId === vendor.id ? null : vendor.id));
  };

  // Compute Current KPI Stats
  const currentStats = useMemo(() => {
    if (serverStats) {
      return {
        avgRating: Number(serverStats.averageRating || 0),
        avgRatingChange: Number(serverStats.ratingGrowthPercentage || 0),
        fulfillmentRate: Number(serverStats.overallFulfillmentRate || 0),
        fulfillmentChange: Number(serverStats.fulfillmentGrowthPercentage || 0),
        cancellationRate: Number(serverStats.overallCancellationRate || 0),
        cancellationChange: Number(serverStats.cancellationGrowthPercentage || 0),
        totalBookings: Number(serverStats.totalBookings || 0),
        totalBookingsChange: Number(serverStats.bookingsGrowthPercentage || 0),
        earnings: formatEarnings(serverStats.totalEarnings),
        earningsChange: Number(serverStats.earningsGrowthPercentage || 0)
      };
    }

    const periodBase = aggregateData[periodKey]?.stats || aggregateData['7 days']?.stats || {};

    // If a specific vendor is selected, display their specific stats
    if (selectedVendor) {
      return {
        avgRating: selectedVendor.rating,
        avgRatingChange: 1.2,
        fulfillmentRate: selectedVendor.fulfillmentRate,
        fulfillmentChange: 2.1,
        cancellationRate: selectedVendor.cancelledRate,
        cancellationChange: -0.5,
        totalBookings: selectedVendor.bookings,
        totalBookingsChange: 3.5,
        earnings: selectedVendor.earnings,
        earningsChange: selectedVendor.momGrowth ?? 4.8
      };
    }

    // If category filtered (and not All), compute category specific aggregates
    if (category !== 'All' && filteredVendors.length > 0) {
      const avgR =
        filteredVendors.reduce((acc, v) => acc + (v.rating || 0), 0) /
        filteredVendors.length;
      const avgFul =
        filteredVendors.reduce((acc, v) => acc + (v.fulfillmentRate || 0), 0) /
        filteredVendors.length;
      const avgCanc =
        filteredVendors.reduce((acc, v) => acc + (v.cancelledRate || 0), 0) /
        filteredVendors.length;
      const totBookings = filteredVendors.reduce((acc, v) => acc + (v.bookings || 0), 0);
      const totEarn = filteredVendors.reduce((acc, v) => acc + (v.earningsRaw || 0), 0);

      return {
        avgRating: Number(avgR.toFixed(1)),
        avgRatingChange: periodBase.avgRatingChange || 0,
        fulfillmentRate: Number(avgFul.toFixed(1)),
        fulfillmentChange: periodBase.fulfillmentChange || 0,
        cancellationRate: Number(avgCanc.toFixed(1)),
        cancellationChange: periodBase.cancellationChange || 0,
        totalBookings: totBookings,
        totalBookingsChange: periodBase.totalBookingsChange || 0,
        earnings: `₹${(totEarn / 100000).toFixed(2)} L`,
        earningsChange: periodBase.earningsChange || 0
      };
    }

    return periodBase;
  }, [periodKey, selectedVendor, category, filteredVendors, aggregateData, serverStats]);

  // Compute Chart Data based on selected vendor data and period/year
  const chartData = useMemo(() => {
    const labels = periodLabels[periodKey] || PERIOD_LABELS_DEFAULT;
    if (serverTrends.length > 0) {
      return {
        labels: serverTrends.map((point) => point.periodLabel),
        points: serverTrends.map((point) => Number(
          activeMetric === 'Earnings'
            ? point.earnings
            : activeMetric === 'Bookings'
              ? point.totalBookings
              : point.fulfillmentRate
        ) || 0)
      };
    }

    if (selectedVendor) {
      const isYearPeriod = period === 'Year' || period === 'This year';
      const yearFactors = {
        '2026': 1.0,
        '2025': 0.88,
        '2024': 0.76,
        '2023': 0.64,
        '2022': 0.52
      };
      const yearMultiplier = isYearPeriod ? (yearFactors[selectedYear] || 1.0) : 1.0;

      // 1. Direct match in vendor trends (for specific year or periodKey)
      const directYearTrend = isYearPeriod && selectedVendor.trends?.[selectedYear]?.[activeMetric];
      if (directYearTrend) {
        return { labels, points: directYearTrend };
      }

      const directTrend = selectedVendor.trends?.[periodKey]?.[activeMetric];
      if (directTrend) {
        if (isYearPeriod) {
          const scaledPoints = directTrend.map((val) =>
            activeMetric === 'Fulfillment'
              ? Number(Math.max(80, Math.min(100, val - (2026 - parseInt(selectedYear || '2026', 10)) * 0.4)).toFixed(1))
              : Math.round(val * yearMultiplier)
          );
          return { labels, points: scaledPoints };
        }
        return { labels, points: directTrend };
      }

      // 2. Dynamic derivation from vendor core data if trends structure not explicitly provided
      if (activeMetric === 'Earnings') {
        const base = (selectedVendor.earningsRaw || 50000) * yearMultiplier;
        let points;
        if (periodKey === '7 days') {
          points = [0.12, 0.11, 0.08, 0.13, 0.05, 0.24, 0.27].map((r) => Math.round(base * r));
        } else if (periodKey === '30 days') {
          points = [0.18, 0.22, 0.28, 0.32].map((r) => Math.round(base * r * 3.5));
        } else if (periodKey === '90 days') {
          points = [0.28, 0.34, 0.38].map((r) => Math.round(base * r * 10));
        } else {
          points = [0.18, 0.23, 0.27, 0.32].map((r) => Math.round(base * r * 35));
        }
        return { labels, points };
      }

      if (activeMetric === 'Bookings') {
        const bBase = (selectedVendor.bookings || 200) * yearMultiplier;
        let points;
        if (periodKey === '7 days') {
          points = [0.13, 0.12, 0.09, 0.14, 0.06, 0.22, 0.24].map((r) => Math.round(bBase * r * 0.7));
        } else if (periodKey === '30 days') {
          points = [0.2, 0.23, 0.27, 0.3].map((r) => Math.round(bBase * r * 3.5));
        } else if (periodKey === '90 days') {
          points = [0.29, 0.34, 0.37].map((r) => Math.round(bBase * r * 10));
        } else {
          points = [0.2, 0.23, 0.27, 0.3].map((r) => Math.round(bBase * r * 35));
        }
        return { labels, points };
      }

      if (activeMetric === 'Fulfillment') {
        const fRate = selectedVendor.fulfillmentRate || 95;
        const diffs = periodKey === '7 days'
          ? [-0.4, 0.2, -0.6, 0.5, -1.0, 0.8, 0]
          : [-0.6, -0.2, 0.1, 0];
        const points = diffs.map((d) => Number(Math.max(80, Math.min(100, fRate + d)).toFixed(1)));
        return { labels, points };
      }
    }

    // Default aggregate for current period and metric
    const aggPoints = aggregateData[periodKey]?.trends?.[activeMetric] || [
      35500, 27500, 19500, 35000, 10500, 46500, 47000
    ];

    // If category filtered, scale appropriately
    if (category !== 'All' && filteredVendors.length > 0 && vendors.length > 0) {
      const ratio = filteredVendors.length / vendors.length;
      if (activeMetric === 'Fulfillment') {
        return { labels, points: aggPoints };
      }
      return {
        labels,
        points: aggPoints.map((pt) => Math.round(pt * ratio))
      };
    }

    return {
      labels,
      points: aggPoints
    };
  }, [periodKey, selectedVendor, selectedYear, period, activeMetric, category, filteredVendors, periodLabels, aggregateData, vendors.length, serverTrends]);

  // Rating breakdown computed dynamically from selected vendor data
  const reviewsData = useMemo(() => {
    if (serverReviews) {
      const totalCount = serverReviews.reduce((total, item) => total + Number(item.reviewCount || 0), 0);
      return {
        average: Number(serverStats?.averageRating || selectedVendor?.rating || 0),
        totalCount: totalCount.toLocaleString(),
        breakdown: serverReviews.map((item) => ({
          star: Number(item.stars || 0),
          percentage: Number(item.percentage || 0),
          count: Number(item.reviewCount || 0)
        }))
      };
    }

    if (selectedVendor) {
      if (selectedVendor.reviews && selectedVendor.reviews.breakdown) {
        return selectedVendor.reviews;
      }
      const total = selectedVendor.reviewsCount || 100;
      const r = selectedVendor.rating || 4.5;
      const star5Pct = Math.min(95, Math.max(10, Math.round((r - 3.5) * 60 + 20)));
      const star4Pct = Math.min(40, Math.max(5, Math.round((5 - r) * 20 + 10)));
      const rem = Math.max(0, 100 - star5Pct - star4Pct);
      const star3Pct = Math.round(rem * 0.6);
      const star2Pct = Math.round(rem * 0.25);
      const star1Pct = Math.max(0, 100 - star5Pct - star4Pct - star3Pct - star2Pct);

      return {
        average: r,
        totalCount: total.toLocaleString(),
        breakdown: [
          { star: 5, percentage: star5Pct, count: Math.round(total * (star5Pct / 100)) },
          { star: 4, percentage: star4Pct, count: Math.round(total * (star4Pct / 100)) },
          { star: 3, percentage: star3Pct, count: Math.round(total * (star3Pct / 100)) },
          { star: 2, percentage: star2Pct, count: Math.round(total * (star2Pct / 100)) },
          { star: 1, percentage: star1Pct, count: Math.round(total * (star1Pct / 100)) }
        ]
      };
    }

    return aggregateData[periodKey]?.reviews || aggregateData['7 days']?.reviews || { average: 0, totalCount: '0', breakdown: [] };
  }, [periodKey, selectedVendor, aggregateData, serverReviews, serverStats]);

  const handleClearFilters = () => {
    setCategory('All');
    setSearchQuery('');
    setSelectedVendorId(null);
    setLeaderboardPage(1);
  };

  return (
    <div className="vp-container">
      {/* Left accent strip */}
      <div className="vp-left-accent" />

      <div className="vp-inner-wrapper">
        {/* Header */}
        <Header />

        {/* Filter Controls Bar */}
        <FilterBar
          period={period}
          onPeriodChange={(value) => {
            setPeriod(value);
            setLeaderboardPage(1);
          }}
          selectedYear={selectedYear}
          onYearChange={(value) => {
            setSelectedYear(value);
            setLeaderboardPage(1);
          }}
          category={category}
          onCategoryChange={(cat) => {
            setCategory(cat);
            setSelectedVendorId(null);
            setLeaderboardPage(1);
          }}
          searchQuery={searchQuery}
          onSearchChange={(query) => {
            setSearchQuery(query);
            setLeaderboardPage(1);
          }}
          onClearSearch={() => {
            setSearchQuery('');
            setLeaderboardPage(1);
          }}
          periods={periods}
          categories={categories}
        />
        {apiError && <p className="vp-no-results" role="alert">{apiError}</p>}

        {/* 5 KPI Summary Cards - only shown when a vendor is selected */}
        {selectedVendor && <StatCards stats={currentStats} />}

        {/* Vendor Leaderboard */}
        <section className="vp-bottom-section">
          <VendorLeaderboard
            vendors={filteredVendors}
            selectedVendor={selectedVendor}
            onSelectVendor={handleSelectVendor}
            currentPage={leaderboardPage}
            onPageChange={setLeaderboardPage}
          />
          {filteredVendors.length === 0 && (
            <div className="vp-no-results">
              <p>No vendors matched your filter criteria.</p>
              <button
                type="button"
                className="vp-reset-btn"
                onClick={handleClearFilters}
              >
                Reset filters
              </button>
            </div>
          )}
        </section>

        {/* Middle Section: Chart and Rating Breakdown - only shown when a vendor is selected */}
        {selectedVendor && (
          <section className="vp-middle-grid">
            <TrendChart
              metric={activeMetric}
              onMetricChange={setActiveMetric}
              period={period === 'Year' || period === 'This year' ? selectedYear : period}
              dataPoints={chartData.points}
              labels={chartData.labels}
              selectedVendor={selectedVendor}
              onClearVendor={() => {
                setSelectedVendorId(null);
                setLeaderboardPage(1);
              }}
            />

            <RatingBreakdown
              rating={reviewsData.average}
              totalReviews={reviewsData.totalCount}
              breakdown={reviewsData.breakdown}
            />
          </section>
        )}
      </div>
    </div>
  );
}

const PERIOD_LABELS_DEFAULT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
