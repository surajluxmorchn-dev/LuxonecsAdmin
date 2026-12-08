
import { memo, useState } from "react";
import { Box } from "@chakra-ui/react";

import "./offerscoupons.css";
import Navbar from "../NavBar/Navbar/navbar";
import CouponsManagement from "./coupons/CouponsManagement";
import PromoCodeManagement from "./promo/PromoCodeManagement";
import DiscountOffers from "./dicounts/DiscountOffers";
import UsageLimit from "./usage/UsageLimit";
import OfferValidity from "./validity/OffersValidity";
import OfferAnalytics from "./analytics/OfferAnalytics";

const categories = [
  "Coupons",
  "Discount Offers",
  "Promo Codes",
  "Validity",
  "Usage Limit",
  "Offer Analytics",
];

const MemoNavbar = memo(Navbar);

function OffersContent({ activeCategory }) {
  return (
    <>
      {activeCategory === "Coupons" && <CouponsManagement />}
      {activeCategory === "Promo Codes" && <PromoCodeManagement />}
      {activeCategory === "Discount Offers" && <DiscountOffers />}
      {activeCategory === "Usage Limit" && <UsageLimit />}
      {activeCategory === "Validity" && <OfferValidity />}
      {activeCategory === "Offer Analytics" && <OfferAnalytics />}


    </>
  );
}

function OffersCoupons({
  email = "",
  location = "Chennai, Tamil Nadu",
  onLogout,
}) {
  const [activeCategory, setActiveCategory] = useState("Coupons");
  const [searchValue, setSearchValue] = useState("");

  const suggestions = [
    ...categories,
    "Active Coupons",
    "Expired Coupons",
    "Create New Offer",
    "Usage Statistics",
  ];

  return (
    <Box
      className="offers-coupons-page"
      minH="100vh"
      w="100%"
      bg="#f7f9fc"
    >
      <MemoNavbar
        email={email}
        location={location}
        categories={categories}
        showCategories={true}
        activeCategory={activeCategory}
        searchValue={searchValue}
        suggestions={suggestions}
        onSearchChange={setSearchValue}
        onSelectCategory={setActiveCategory}
        onLogout={onLogout}
      />

      <Box
        className="offers-coupons-content"
        px={{ base: 4, md: 6 }}
        py={6}
      >
        <OffersContent activeCategory={activeCategory} />
      </Box>
    </Box>
  );
}

export default OffersCoupons;