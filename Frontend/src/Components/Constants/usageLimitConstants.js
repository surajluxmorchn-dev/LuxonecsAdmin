import { Globe, IndianRupee, Users } from "lucide-react";

export const USAGE_DISCOUNT_TYPE_MAP = {
  "Percentage Discount": "PERCENTAGE",
  "Flat Discount": "FLAT_AMOUNT",
};

export const USAGE_CAMPAIGN_TYPE = "MARKETING";
export const USAGE_APPLICABILITY = "ALL_EVENTS";

export const USAGE_SUCCESS_MESSAGE = "Promo code created successfully!";
export const USAGE_ERROR_MESSAGE = "Unable to create promo code.";

export const initialForm = {
  couponName: "",
  couponCode: "",
  discountType: "Percentage Discount",
  discountValue: "",
  validFrom: "",
  expiryDate: "",
  perUserLimit: "1",
  globalLimit: "100",
  minimumOrderValue: "500",
};

export const fields = [
  {
    id: "perUserLimit",
    title: "Per User Limit",
    description: "Maximum uses allowed for each customer.",
    placeholder: "e.g. 1",
    helper: "Set how many times one customer can redeem.",
    icon: Users,
    suffix: "Uses",
  },
  {
    id: "globalLimit",
    title: "Global Redemption Cap",
    description: "Total redemptions allowed across all users.",
    placeholder: "e.g. 100",
    helper: "Set the overall redemption capacity.",
    icon: Globe,
    suffix: "Redemptions",
  },
  {
    id: "minimumOrderValue",
    title: "Minimum Order Value",
    description: "Minimum booking amount required.",
    placeholder: "e.g. 500",
    helper: "Customers must meet this order value.",
    icon: IndianRupee,
    suffix: "INR",
  },
];

export const discountOptions = [
  {
    value: "Percentage Discount",
    title: "Percentage",

    symbol: "%",
  },
  {
    value: "Flat Discount",
    title: "Flat Discount",

    symbol: "₹",
  },
];