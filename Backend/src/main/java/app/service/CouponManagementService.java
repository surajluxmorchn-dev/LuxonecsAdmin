package app.service;

import java.time.LocalDate;
import java.util.List;

import com.cityspace.offers.dto.CouponCheckResponse;
import com.cityspace.offers.dto.CouponRequest;
import com.cityspace.offers.dto.CouponResponse;
import com.cityspace.offers.dto.CouponSummaryResponse;

public interface CouponManagementService {

	String createCoupon(CouponRequest request);

	public List<CouponResponse> getAllCoupons(String search, String couponCode, String couponName, String couponType,
			String couponStatus, String discountType, LocalDate fromDate, LocalDate toDate);

	// public List<CouponResponse> getAllCoupons();

	// get coupons by id
	CouponResponse getCouponsById(Long couponId);

	CouponResponse updateCoupon(Long couponId, CouponRequest request);

	String updateCouponStatus(Long couponId, String status);

	boolean deleteCoupon(Long couponId);

	CouponSummaryResponse getCouponSummary();

	CouponCheckResponse checkCouponCode(String couponCode);

	String generateCouponCode(int length);

}
