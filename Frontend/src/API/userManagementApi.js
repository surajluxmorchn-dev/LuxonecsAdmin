import axiosClient from "./axios.js";

function formatDate(value, options) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", options);
}

function normalizeStatus(value) {
  const status = String(value || "").toLowerCase();
  if (status === "blocked") return "Blocked";
  if (status === "inactive") return "Inactive";
  if (status === "complete") return "Complete";
  if (status === "completed") return "Completed";
  if (["success", "successful", "paid"].includes(status)) return "Success";
  if (["failed", "failure", "declined"].includes(status)) return "Failed";
  if (status === "pending") return "Pending";
  if (status === "cancelled" || status === "canceled") return "Cancelled";
  if (status === "confirmed") return "Confirmed";
  return status ? status[0].toUpperCase() + status.slice(1) : "—";
}

function normalizePaymentStatus(value) {
  const status = String(value || "").toLowerCase();
  if (["success", "successful", "completed", "complete", "paid"].includes(status)) return "Success";
  return normalizeStatus(value);
}

export function mapApiUser(user) {
  return {
    id: String(user.userId),
    name: user.userName || "—",
    email: user.email || "—",
    mobile: user.phoneno == null ? "—" : String(user.phoneno),
    status: normalizeStatus(user.status),
    joined: formatDate(user.createdAt, { day: "2-digit", month: "short", year: "numeric" }),
    location: user.userLocation || "—",
    totalBookings: Number(user.totalBookings || 0),
    totalPayments: Number(user.totalPayments || 0),
  };
}

export function mapApiBooking(booking) {
  const bookingDate = booking.bookingDate;
  return {
    id: String(booking.bookingId),
    customer: booking.customerName || "—",
    phone: "—",
    vendor: booking.eventName || "—",
    vendorType: booking.category || "—",
    type: booking.category || "Booking",
    date: formatDate(bookingDate, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    amount: booking.amount == null ? "0" : String(booking.amount),
    status: normalizeStatus(booking.bookingStatus),
  };
}

export function mapApiPayment(payment) {
  const paymentDate = payment.paymentDate;
  return {
    transaction: payment.paymentId || payment.razorpayPaymentId || payment.razorpayOrderId || "—",
    invoice: "—",
    bookingId: payment.bookingId || "—",
    invoiceDate: formatDate(paymentDate, { day: "2-digit", month: "short", year: "numeric" }),
    type: payment.paymentType || "Payment",
    amount: payment.amount == null ? "0" : String(payment.amount),
    method: payment.paymentType || "—",
    status: normalizePaymentStatus(payment.paymentStatus),
    date: formatDate(paymentDate, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    dateKey: paymentDate ? String(paymentDate).slice(0, 10) : "",
  };
}

export async function fetchUsers(params = {}) {
  const response = await axiosClient.get("getallusers", { params });
  return {
    ...response.data,
    users: (response.data?.users || []).map(mapApiUser),
  };
}

export async function fetchUser(userId) {
  const response = await axiosClient.get(`user/${encodeURIComponent(userId)}`);
  return mapApiUser(response.data);
}

export async function updateUserStatus(userId, action) {
  const response = await axiosClient.put(
    `user/${encodeURIComponent(userId)}/status`,
    { action },
  );
  return response.data;
}

export async function deleteUser(userId) {
  const response = await axiosClient.delete(`user/${encodeURIComponent(userId)}`);
  return response.data;
}

export async function fetchUserBookings(userId, params = {}) {
  const response = await axiosClient.get(
    `user/${encodeURIComponent(userId)}/booking-summary`,
    { params },
  );
  return {
    ...response.data,
    bookings: (response.data?.bookings || []).map(mapApiBooking),
  };
}

export async function fetchUserPayments(userId, params = {}) {
  const response = await axiosClient.get(
    `user/${encodeURIComponent(userId)}/payments`,
    { params },
  );
  return {
    ...response.data,
    payments: (response.data?.payments || []).map(mapApiPayment),
  };
}
