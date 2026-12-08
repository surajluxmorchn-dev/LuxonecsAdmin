import { useState } from "react";
import AdminUsers from "./AdminSettings/adminusers/AdminUsers.jsx";
import CommissionSettings from "./AdminSettings/commisionsettings/CommissionSettings.jsx";
import RoleBasedAccess from "./AdminSettings/RoleAccess/Rolebasedaccess.jsx";
import NotificationSettings from "./SideBar/DashBoard/Notification/NotificationSettings.jsx";
import paymentSettingsData from "./SideBar/DashBoard/data/paymentSettings.json";
import CurrenciesTab from "./SideBar/DashBoard/payments/CurrenciesTab.jsx";
import InfoBanner from "./SideBar/DashBoard/payments/InfoBanner.jsx";
import PaymentGatewaysTab from "./SideBar/DashBoard/payments/PaymentGatewaysTab.jsx";
import TaxRatesTab from "./SideBar/DashBoard/payments/TaxRatesTab.jsx";
import "./AdminSettings.css";

const SETTINGS_TABS = [
  { id: "admin-users", label: "Admin Users" },
  { id: "commission-settings", label: "Commission Settings" },
  { id: "payments", label: "Payment Settings" },
  { id: "notifications", label: "Notification Settings" },
];

function PaymentSettings() {
  const [activeTab, setActiveTab] = useState(paymentSettingsData.tabs[0].id);
  const [settings, setSettings] = useState(paymentSettingsData.initialSettings);
  const activeTabInfo = paymentSettingsData.tabs.find(
    (tab) => tab.id === activeTab,
  );

  return (
    <section className="payment-settings" aria-labelledby="payment-settings-title">
      <header className="settings-section-heading">
        <h2 id="payment-settings-title">{paymentSettingsData.page.title}</h2>
        <p>{paymentSettingsData.page.subtitle}</p>
      </header>

      <nav className="payment-settings-tabs" aria-label="Payment settings sections">
        {paymentSettingsData.tabs.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={activeTab === tab.id ? "is-active" : ""}
            aria-current={activeTab === tab.id ? "page" : undefined}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <InfoBanner message={paymentSettingsData.infoMessages[activeTab]} />

      {activeTab === "gateways" && (
        <PaymentGatewaysTab
          razorpay={settings.razorpay}
          onChange={(razorpay) => setSettings((current) => ({ ...current, razorpay }))}
        />
      )}
      {activeTab === "tax-rates" && (
        <TaxRatesTab
          taxSettings={settings.taxSettings}
          onChange={(taxSettings) =>
            setSettings((current) => ({ ...current, taxSettings }))
          }
        />
      )}
      {activeTab === "currencies" && (
        <CurrenciesTab
          availableCurrencies={paymentSettingsData.availableCurrencies}
          currencySettings={settings.currencySettings}
          onChange={(currencySettings) =>
            setSettings((current) => ({ ...current, currencySettings }))
          }
        />
      )}
      {!activeTabInfo && <p role="alert">Payment settings section not found.</p>}
    </section>
  );
}

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("admin-users");
  const [selectedUser, setSelectedUser] = useState(null);

  if (selectedUser) {
    return (
      <RoleBasedAccess
        selectedUser={selectedUser}
        onBack={() => setSelectedUser(null)}
      />
    );
  }

  return (
    <main className="admin-settings-page">
      <header className="admin-settings-heading">
        <p className="admin-settings-eyebrow">ADMIN PORTAL / ADMIN SETTINGS</p>
        <h1>Admin Settings</h1>
        <p>Manage administrator access, commissions, payments, and notifications.</p>
      </header>

      <nav className="admin-settings-tabs" aria-label="Admin settings sections">
        {SETTINGS_TABS.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={activeTab === tab.id ? "is-active" : ""}
            aria-current={activeTab === tab.id ? "page" : undefined}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "admin-users" && <AdminUsers onSelectUser={setSelectedUser} />}
      {activeTab === "commission-settings" && <CommissionSettings />}
      {activeTab === "notifications" && <NotificationSettings />}
      {activeTab === "payments" && <PaymentSettings />}
    </main>
  );
}
