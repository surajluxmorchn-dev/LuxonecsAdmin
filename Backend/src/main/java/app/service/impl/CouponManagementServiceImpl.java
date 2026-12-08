package com.cityspace.offers.service.impl;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cityspace.offers.dao.CouponDao;
import com.cityspace.offers.dto.CouponCheckResponse;
import com.cityspace.offers.dto.CouponRequest;
import com.cityspace.offers.dto.CouponResponse;
import com.cityspace.offers.dto.CouponSummaryResponse;
import com.cityspace.offers.entity.Coupon;
import com.cityspace.offers.exception.InvalidCouponRequestException;
import com.cityspace.offers.service.CouponManagementService;

@Service
public class CouponManagementServiceImpl implements CouponManagementService {

	@Autowired
	private CouponDao couponDao;

	@Value("${coupon.code.prefix}")
	private String couponCodePrefix;

	@Value("${coupon.code.characters}")
	private String couponCodeCharacters;

	@Value("${coupon.code.minLength}")
	private int minLength;

	@Value("${coupon.code.maxLength}")
	private int maxLength;

	private static final SecureRandom RANDOM = new SecureRandom();

	@Override
	@Transactional
	public String createCoupon(CouponRequest request) {
		Coupon coupon = new Coupon();

		coupon.setCouponCode(request.getCouponCode());
		coupon.setCouponName(request.getCouponName());
		coupon.setCouponType(request.getCouponType());
		coupon.setCompanyName(request.getCompanyName());
		coupon.setDescription(request.getDescription());
		coupon.setDiscountType(request.getDiscountType());
		coupon.setDiscountValue(request.getDiscountValue());

		if (!request.getValidUntil().isAfter(request.getValidFrom())) {
			throw new InvalidCouponRequestException("Expiry date must be after the valid from date");
		}
		coupon.setValidFrom(request.getValidFrom());
		coupon.setValidUntil(request.getValidUntil());
		coupon.setUsageLimit(request.getUsageLimit());

		// Default values
		coupon.setTotalUsage(0);
		coupon.setCouponStatus(request.getCouponStatus() != null ? request.getCouponStatus() : "ACTIVE");

		coupon.setApplicability(request.getApplicability());
		coupon.setCreatedBy(request.getCreatedBy());
		coupon.setUpdatedBy(request.getCreatedBy());

		// Save coupon
		int rowsAffected = couponDao.createCoupon(coupon);

		if (rowsAffected != 1) {
			throw new InvalidCouponRequestException("Unable to create coupon");
		}

		return coupon.getCouponCode();
	}

//	@Override
//	public List<CouponResponse> getAllCoupons() {
//
//		List<Coupon> coupons = couponDao.getAllCoupons();
//
//		return coupons.stream().map(this::convertToResponse).collect(Collectors.toList());
//
//	}
	@Override
	public List<CouponResponse> getAllCoupons(String search, String couponCode, String couponName, String couponType,
			String couponStatus,String discountType, LocalDate fromDate, LocalDate toDate) {

		List<Coupon> coupons = couponDao.getAllCoupons(search,couponCode, couponName, couponType, couponStatus,discountType, fromDate,
				toDate);

		return coupons.stream().map(coupon -> {

			CouponResponse response = new CouponResponse();

			response.setCouponId(coupon.getCouponId());

			response.setCouponCode(coupon.getCouponCode());
			response.setCouponName(coupon.getCouponName());
			response.setCouponType(coupon.getCouponType());
			response.setCompanyName(coupon.getCompanyName());

			response.setDescription(coupon.getDescription());

			response.setDiscountType(coupon.getDiscountType());
			response.setDiscountValue(coupon.getDiscountValue());

			response.setValidFrom(coupon.getValidFrom());
			response.setValidUntil(coupon.getValidUntil());

			response.setUsageLimit(coupon.getUsageLimit());
			response.setTotalUsage(coupon.getTotalUsage());

			response.setCouponStatus(coupon.getCouponStatus());
			response.setApplicability(coupon.getApplicability());

			response.setCreatedBy(coupon.getCreatedBy());
			response.setUpdatedBy(coupon.getUpdatedBy());

			response.setCreatedAt(coupon.getCreatedAt());
			response.setUpdatedAt(coupon.getUpdatedAt());

			// Calculate remaining usage
			response.setRemainingUsage(
			    coupon.getUsageLimit() != null && coupon.getTotalUsage() != null
			        ? coupon.getUsageLimit() - coupon.getTotalUsage()
			        : null
			);

			return response;
		}).toList();
	}

	// get coupons by Id

	@Override
	public CouponResponse getCouponsById(Long couponId) {
		validateCouponId(couponId);
		Coupon coupon = couponDao.getCouponById(couponId);

		if (coupon == null) {
			throw new InvalidCouponRequestException("Coupon Details not found");
		}

		return convertToResponse(coupon);
	}

	@Override
	@Transactional
	public CouponResponse updateCoupon(Long couponId, CouponRequest request) {

		if (couponId == null || couponId <= 0) {
			throw new InvalidCouponRequestException("Invalid coupon ID");
		}

		if (request == null) {
			throw new InvalidCouponRequestException("Coupon request cannot be null");
		}

		Coupon existingCoupon = couponDao.getCouponById(couponId);

		if (existingCoupon == null) {
			throw new InvalidCouponRequestException("Coupon not found");
		}

		// Update coupon details
		existingCoupon.setCouponCode(request.getCouponCode());
		existingCoupon.setCouponName(request.getCouponName());
		existingCoupon.setCouponType(request.getCouponType());
		existingCoupon.setDiscountType(request.getDiscountType());
		existingCoupon.setDiscountValue(request.getDiscountValue());

		if (!request.getValidUntil().isAfter(request.getValidFrom())) {
			throw new InvalidCouponRequestException("Expiry date must be after the valid from date");
		}
		existingCoupon.setValidFrom(request.getValidFrom());
		existingCoupon.setValidUntil(request.getValidUntil());
		existingCoupon.setUsageLimit(request.getUsageLimit());

		boolean updated = couponDao.updateCoupon(couponId, existingCoupon);

		if (!updated) {
			throw new InvalidCouponRequestException("Failed to update Coupon");
		}

		return convertToResponse(existingCoupon);

	}

	public String updateCouponStatus(Long couponId, String status) {

		validateCouponId(couponId);

		if (!status.equalsIgnoreCase("ACTIVE") && !status.equalsIgnoreCase("EXPIRED")) {
			throw new InvalidCouponRequestException("Invalid coupon status");
		}
		boolean updated = couponDao.updateCouponStatus(couponId, status);

		if (!updated) {
			throw new InvalidCouponRequestException("Unable to update coupon status. Coupon not found.");
		}
		return status.equalsIgnoreCase("ACTIVE") ? "Coupon activated successfully" : "Coupon deactivated successfully";
	}

	@Override
	public boolean deleteCoupon(Long couponId) {

		return couponDao.deleteCoupon(couponId);
	}

	@Override
	public CouponSummaryResponse getCouponSummary() {

		return couponDao.getCouponSummary();
	}

	@Override
	public CouponCheckResponse checkCouponCode(String couponCode) {

		if (couponCode == null || couponCode.trim().isEmpty()) {
			throw new InvalidCouponRequestException("Coupon code is required");
		}

		couponCode = couponCode.trim().toUpperCase();

		// Validate coupon code format
		if (!couponCode.matches("^[A-Z0-9]{4,20}$")) {
			throw new InvalidCouponRequestException("Invalid coupon code format. Only letters and numbers are allowed");
		}

		// Check duplicate records
		int count = couponDao.countCouponCode(couponCode);

		if (count > 1) {
			throw new InvalidCouponRequestException("Duplicate coupon code records found");
		}

		// Check whether coupon already exists
		if (count == 1) {

			List<String> statuses = couponDao.getCouponStatusesByCode(couponCode);

			boolean active = statuses.stream().anyMatch(status -> "ACTIVE".equalsIgnoreCase(status));

			if (active) {
				throw new InvalidCouponRequestException("Coupon code already exists and is active");
			}

			throw new InvalidCouponRequestException("Coupon code already exists but is expired");
		}

		// Coupon code is available
		CouponCheckResponse response = new CouponCheckResponse();

		response.setCouponCode(couponCode);
		response.setAvailable(true);
		response.setMessage("Coupon code is available");

		return response;
	}

	@Override
	public String generateCouponCode(int length) {

		if (length < minLength || length > maxLength) {
			throw new InvalidCouponRequestException(
					"Coupon code length must be between " + minLength + " and " + maxLength);
		}

		for (int attempt = 0; attempt < 20; attempt++) {

			StringBuilder code = new StringBuilder(couponCodePrefix);

			for (int i = 0; i < length; i++) {

				int index = RANDOM.nextInt(couponCodeCharacters.length());

				code.append(couponCodeCharacters.charAt(index));
			}

			String couponCode = code.toString();

			// Check uniqueness
			int count = couponDao.countCouponCode(couponCode);

			if (count == 0) {
				return couponCode;
			}
		}

		throw new InvalidCouponRequestException("Unable to generate a unique coupon code. Please try again");
	}

	// validate Coupon ID
	private void validateCouponId(Long couponId) {

		if (couponId == null || couponId <= 0) {

			throw new InvalidCouponRequestException("Coupon ID is required");
		}
	}
	// ==========================================
	// ENTITY TO RESPONSE CONVERSION
	// ==========================================

	private CouponResponse convertToResponse(Coupon coupon) {

		CouponResponse response = new CouponResponse();

		response.setCouponId(coupon.getCouponId());
		response.setCouponCode(coupon.getCouponCode());
		response.setCouponName(coupon.getCouponName());
		response.setCouponType(coupon.getCouponType());
		response.setCompanyName(coupon.getCompanyName());
		response.setDescription(coupon.getDescription());

		response.setDiscountType(coupon.getDiscountType());
		response.setDiscountValue(coupon.getDiscountValue());

		response.setValidFrom(coupon.getValidFrom());
		response.setValidUntil(coupon.getValidUntil());

		response.setUsageLimit(coupon.getUsageLimit());
		response.setTotalUsage(coupon.getTotalUsage());

		response.setRemainingUsage(coupon.getUsageLimit() - coupon.getTotalUsage());

		response.setCouponStatus(coupon.getCouponStatus());
		response.setApplicability(coupon.getApplicability());

		response.setCreatedBy(coupon.getCreatedBy());
		response.setUpdatedBy(coupon.getUpdatedBy());

		response.setCreatedAt(coupon.getCreatedAt());
		response.setUpdatedAt(coupon.getUpdatedAt());

		return response;
	}

}
