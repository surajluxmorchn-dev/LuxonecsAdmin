import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import AdminLogin from "./Components/Auth/LogIn/login.jsx";
import ForgotPassword from "./Components/Auth/ForgotPass/forgotpass.jsx";
import OTPVerification from "./Components/Auth/OTP/otp.jsx";
import Sidebar from "./Components/SideBar/SidebarUI/sidebar.jsx";
import UserDashboard from "./Components/SideBar/DashBoard/UserOverview/UserDashboard.jsx";
import VendorDashboard from "./Components/SideBar/DashBoard/VendorOverview/VendorDashboard.jsx";
import BookingDashboard from "./Components/SideBar/DashBoard/BookingOverview/BookingDashboard.jsx";
import RevenueDashboard from "./Components/SideBar/DashBoard/RevenueOverview/RevenueDashboard.jsx";
import RoleBasedAccess from "./Components/AdminSettings/RoleAccess/Rolebasedaccess.jsx";
import ManagementPage from "./Components/SideBar/ManagementPage.jsx";
import ReviewsDashboard from "./Components/SideBar/DashBoard/Reviews/ReviewsDashboard.jsx";
import AdminSettings from "./Components/AdminSettings.jsx";
import UserManagementLayout from "./Components/usermanagement/UserManagementLayout.jsx";
import DocumentVerification from "./Components/SideBar/DashBoard/Documentverification/DocumentVerification.jsx";
import BlockUnblockVendor from "./Components/SideBar/DashBoard/BlockUnblockVendor/BlockUnblockVendor.jsx";
import VendorPerformance from "./Components/SideBar/DashBoard/VendorPerformance/VendorPerformance.jsx";
import FeaturedItems from "./contectmanagement/featureditems.jsx";
import FAQs from "./contectmanagement/faqs/faqs.jsx";
import Notifications from "./contectmanagement/notifications/notifications.jsx";
import {
  loginAdmin,
  logoutAdmin,
  resendAdminOtp,
  requestPasswordReset,
  verifyAdminOtp,
} from "./API/adminApi.js";
import CouponsPage from "./Components/offerscoupons/offerscoupons.jsx";

const DEMO_MODE = import.meta.env.DEV && !import.meta.env.VITE_ADMIN_API_URL;
const SESSION_KEY = "cityspace-admin-session";

const sidebarRoutes = {
  "Role Access": "/role-access",
  "User Management": "/users",
  "Vendor Management": "/vendor-management",
  "Booking Management": "/booking-management",
  "Dashboard": "/dashboard",
  "Reports & Analytics": "/reports-analytics",
  "Reviews & Ratings": "/reviews",
  "Content Management": "/content-management",
  "Notifications": "/notifications",
  "Admin Settings": "/admin-settings",
};

const contentSections = [
  { label: "Featured Items", path: "/content-management" },
  { label: "FAQs", path: "/faqs" },
  { label: "Notifications", path: "/notifications" },
];

const vendorSections = [
  { label: "Document Verification", path: "/vendor-management/document-verification" },
  { label: "Blocked / Unblocked Vendor", path: "/vendor-management/blocked-unblocked" },
  { label: "Vendor Performance", path: "/vendor-management/performance" },
];

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function createDemoOtp() {
  const digits = new Uint32Array(1);
  window.crypto.getRandomValues(digits);
  return String(digits[0] % 1000000).padStart(6, "0");
}

function DashboardPage({ initialCategory }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || initialCategory || "Total Users";
  const session = readSession();
  const email = session?.email || "";

  const selectCategory = (nextCategory) => {
    setSearchParams({ category: nextCategory });
  };

  if (category === "Total Revenue") {
    return (
      <RevenueDashboard
        email={email}
        onSelectCategory={selectCategory}
      />
    );
  }
  if (category === "Total Vendors") {
    return (
      <VendorDashboard
        email={email}
        onSelectCategory={selectCategory}
      />
    );
  }
  if (category === "Total Bookings") {
    return (
      <BookingDashboard
        email={email}
        onSelectCategory={selectCategory}
      />
    );
  }
  return (
    <UserDashboard
      email={email}
      activeCategory={category}
      onSelectCategory={selectCategory}
    />
  );
}

function ContentNavigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <header className="admin-navbar admin-navbar-sections">
      <nav className="admin-navbar-categories" aria-label="Content management sections">
        {contentSections.map(({ label, path }) => (
          <button
            type="button"
            key={label}
            className={`admin-navbar-category${pathname === path ? " is-active" : ""}`}
            aria-current={pathname === path ? "page" : undefined}
            onClick={() => navigate(path)}
          >
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}


function VendorManagementLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const activeSection = vendorSections.find(({ path }) => path === pathname);

  if (pathname === "/vendor-management") {
    return <Navigate to={vendorSections[0].path} replace />;
  }

  return (
    <>
      <header className="admin-navbar admin-navbar-sections">
        <nav className="admin-navbar-categories" aria-label="Vendor management pages">
          {vendorSections.map(({ label, path }) => (
            <button
              type="button"
              key={path}
              className={`admin-navbar-category${pathname === path ? " is-active" : ""}`}
              aria-current={pathname === path ? "page" : undefined}
              onClick={() => navigate(path)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      {activeSection?.path === vendorSections[0].path && <DocumentVerification />}
      {activeSection?.path === vendorSections[1].path && <BlockUnblockVendor />}
      {activeSection?.path === vendorSections[2].path && <VendorPerformance />}
      {!activeSection && <Navigate to={vendorSections[0].path} replace />}
    </>
  );
}


function AdminLayout({ session, onLogout }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const activeSidebarItem =
    Object.entries(sidebarRoutes).find(([, path]) =>
      pathname === path ||
      ((path === "/users" || path === "/vendor-management") && pathname.startsWith(`${path}/`))
    )?.[0] || "Content Management";
  const isContentPath =
    pathname === "/content-management" ||
    pathname === "/faqs" ||
    pathname === "/notifications";

  const handleNavigate = (item) => {
    const path = sidebarRoutes[item];
    if (path) navigate(path);
  };

  return (
    <div className="admin-app-layout">
      <Sidebar
        defaultActive={activeSidebarItem}
        onNavigate={handleNavigate}
        onLogout={onLogout}
      >
        <Sidebar.Brand />
        <Sidebar.Menu />
        <Sidebar.Logout />
      </Sidebar>
      <div className="admin-main">
        {isContentPath && <ContentNavigation />}
        <Routes>
          <Route path="/role-access" element={<RoleBasedAccess onLogout={onLogout} />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/reports-analytics"
            element={<DashboardPage initialCategory="Reports & Analytics" />}
          />
          <Route path="/users/*" element={<UserManagementLayout />} />
          <Route path="/vendor-management/*" element={<VendorManagementLayout />} />
          <Route path="/booking-management" element={<ManagementPage section="Booking Management" email={session.email} />} />
          <Route path="/reviews" element={<ReviewsDashboard email={session.email} />} />
          <Route path="/content-management" element={<FeaturedItems />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/admin-settings" element={<AdminSettings />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(readSession);
  const [authNotice, setAuthNotice] = useState("");
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (!session && pathname !== "/" && pathname !== "/forgot-password" && pathname !== "/otp") {
      navigate("/", { replace: true });
    }
  }, [session, pathname, navigate]);

  const storeSession = (nextSession) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const handleLogin = async (email, password) => {
    if (DEMO_MODE) {
      storeSession({ email, accessToken: "demo-session" });
      navigate("/dashboard");
      return;
    }

    const response = await loginAdmin({ email, password });
    const accessToken = response?.accessToken || response?.token;
    if (!accessToken) throw new Error("The server did not return an access token.");
    storeSession({ email, accessToken });
    navigate("/dashboard");
  };

  const handleLogout = async () => {
    const accessToken = session?.accessToken;
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    setAuthNotice("");
    navigate("/", { replace: true });

    if (accessToken && accessToken !== "demo-session") {
      try {
        await logoutAdmin(accessToken);
      } catch (error) {
        setAuthNotice(error?.message || "Logout failed on the server.");
      }
    }
  };

  const sendPasswordOtp = async (email) => {
    if (DEMO_MODE) {
      sessionStorage.setItem("cityspace-demo-otp", createDemoOtp());
      return;
    }
    await requestPasswordReset(email);
  };

  const resendPasswordOtp = async (email) => {
    if (DEMO_MODE) {
      sessionStorage.setItem("cityspace-demo-otp", createDemoOtp());
      return;
    }
    await resendAdminOtp(email);
  };

  const verifyPasswordOtp = async (email, otp) => {
    if (DEMO_MODE) {
      const expectedOtp = sessionStorage.getItem("cityspace-demo-otp");
      if (!expectedOtp || otp !== expectedOtp) {
        throw new Error("Invalid OTP. Please try again.");
      }
      sessionStorage.removeItem("cityspace-demo-otp");
      storeSession({ email, accessToken: "demo-session" });
      navigate("/dashboard");
      return;
    }
    await verifyAdminOtp(email, otp);
  };

  if (!session) {
    if (pathname === "/forgot-password") {
      return (
        <ForgotPassword>
          <div className="fp-layout">
            <ForgotPassword.Content>
              <ForgotPassword.Form
                onBack={() => navigate("/")}
                onSubmit={sendPasswordOtp}
                demoMode={DEMO_MODE}
                onSuccess={(email) =>
                  navigate(`/otp?email=${encodeURIComponent(email)}`)
                }
              />
            </ForgotPassword.Content>
          </div>
        </ForgotPassword>
      );
    }

    if (pathname === "/otp") {
      const otpEmail =
        new URLSearchParams(search).get("email") || "";
      return (
        <OTPVerification>
          <OTPVerification.Content>
            <OTPVerification.Form
              email={otpEmail}
              demoMode={DEMO_MODE}
              onVerify={(otp, email) => verifyPasswordOtp(email, otp)}
              onResend={resendPasswordOtp}
              onChangeEmail={sendPasswordOtp}
              onBack={() => navigate("/forgot-password")}
            />
          </ForgotPassword.Content>
        </div>
      </ForgotPassword>
    );
  }

  if (route.page === "otp") {
    return (
      <OTPVerification>
        <OTPVerification.Content>
          <OTPVerification.Form
            email={route.email}
            demoMode={DEMO_MODE}
            onVerify={(otp, email) => verifyPasswordOtp(email, otp)}
            onResend={(email) => resendPasswordOtp(email)}
            onChangeEmail={sendPasswordOtp}
            onBack={() => navigate("/forgot-password")}
          />
        </OTPVerification.Content>
      </OTPVerification>
    );
  }

  if (route.page === "user-management") {
    return (
      <div className="admin-app-layout">
        {renderSidebar()}
        <section className="user-management-area">
          <Navbar
            email={session.email}
            showCategories={false}
            onSelectCategory={(category) =>
              navigate(`/dashboard?category=${encodeURIComponent(category)}`)
            }
            onLogout={handleLogout}
          />
          <UserManagementLayout />
        </section>
      </div>
    );
  }

  if (route.page === "dashboard" || route.page === "section") {
    return (
      <div className="admin-app-layout">
        {renderSidebar()}
        {route.page === "dashboard" ? (
          route.category === "Total Revenue" ? (
            <RevenueDashboard
              email={session.email}
              onSelectCategory={(category) =>
                navigate(`/dashboard?category=${encodeURIComponent(category)}`)
              }
              onLogout={handleLogout}
            />
          ) : route.category === "Total Vendors" ? (
            <VendorDashboard
              email={session.email}
              onSelectCategory={(category) =>
                navigate(`/dashboard?category=${encodeURIComponent(category)}`)
              }
              onLogout={handleLogout}
            />
          ) : route.category === "Total Bookings" ? (
            <BookingDashboard
              email={session.email}
              onSelectCategory={(category) =>
                navigate(`/dashboard?category=${encodeURIComponent(category)}`)
              }
              onLogout={handleLogout}
            />
          ) : (
            <UserDashboard
              email={session.email}
              activeCategory={route.category}
              onSelectCategory={(category) =>
                navigate(`/dashboard?category=${encodeURIComponent(category)}`)
              }
              onLogout={handleLogout}
            />
          )
        ) : ["User Management", "Vendor Management", "Booking Management"].includes(route.section) ? (
          <ManagementPage
            section={route.section}
            email={session.email}
            onSelectCategory={(category) =>
              navigate(`/dashboard?category=${encodeURIComponent(category)}`)
            }
            onLogout={handleLogout}
          />
       ) : route.section === "Role Access" ? (
  <RoleBasedAccess onLogout={handleLogout} />
) : route.section === "Offers & Coupons" ? (
  <CouponsPage
    email={session.email}
    onSelectCategory={(category) =>
      navigate(`/dashboard?category=${encodeURIComponent(category)}`)
    }
    onLogout={handleLogout}
  />
) : (
  <main className="admin-section-page">
            <header className="admin-section-header">
              <p>ADMIN PORTAL / {route.section}</p>
              <h1>{route.section}</h1>
              <p>
                This section is not connected to a management API yet. Dashboard
                sample data is available from the Dashboard menu.
              </p>
              <button type="button" onClick={() => navigate("/dashboard")}>
                Return to dashboard
              </button>
            </header>
          </main>
        )}
      </div>
    );
  }

    return (
      <AdminLogin>
        <AdminLogin.Branding />
        <AdminLogin.Content
          onForgot={() => navigate("/forgot-password")}
          onLogin={handleLogin}
          demoMode={DEMO_MODE}
          authNotice={authNotice}
        />
      </AdminLogin>
    );
  }

  return <AdminLayout session={session} onLogout={handleLogout} />;
}

export default function AppWrapper() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
