package app.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import app.dto.*;
import app.service.PromoCodeService;
import app.exception.GlobalExceptionHandler.BadRequestException;

@RestController
@Profile("local")
@RequestMapping("/api/admin/promo-codes")
public class PromoCodeController {

    @Autowired
    private PromoCodeService promoCodeService;

    // CREATE PROMO CODE

    @PostMapping
    public ResponseEntity<ApiResponseDTO<PromoCodeResponseDTO>>
            createPromoCode(

                    @Valid @RequestBody PromoCodeRequestDTO request,
                    @RequestHeader("adminId") String adminId) {

        validateAdminId(adminId);

        PromoCodeResponseDTO response =
                promoCodeService.createPromoCode(request, adminId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponseDTO.success(
                        201,
                        "Promo code created successfully",
                        response));
    }

    // GET ALL PROMO CODES

    @GetMapping
    public ResponseEntity<ApiResponseDTO<
            PaginationResponseDTO<PromoCodeResponseDTO>>>
            getPromoCodes(

                    @Valid @ModelAttribute CampaignFilterDTO filter) {

        PaginationResponseDTO<PromoCodeResponseDTO> response =
                promoCodeService.getPromoCodes(filter);

        return ResponseEntity.ok(ApiResponseDTO.success(
                200,
                "Promo codes fetched successfully",
                response));
    }

    // GET PROMO CODE BY ID

    @GetMapping("/{promoCodeId}")
    public ResponseEntity<ApiResponseDTO<PromoCodeResponseDTO>>
            getPromoCode(

                    @PathVariable("promoCodeId") Long promoCodeId) {

        validatePromoCodeId(promoCodeId);

        PromoCodeResponseDTO response =
                promoCodeService.getPromoCode(promoCodeId);

        return ResponseEntity.ok(ApiResponseDTO.success(
                200,
                "Promo code fetched successfully",
                response));
    }

    // UPDATE PROMO CODE

    @PutMapping("/{promoCodeId}")
    public ResponseEntity<ApiResponseDTO<PromoCodeResponseDTO>>
            updatePromoCode(

                    @PathVariable("promoCodeId") Long promoCodeId,
                    @Valid @RequestBody PromoCodeRequestDTO request,
                    @RequestHeader("adminId") String adminId) {

        validatePromoCodeId(promoCodeId);
        validateAdminId(adminId);

        PromoCodeResponseDTO response =
                promoCodeService.updatePromoCode(
                        promoCodeId, request, adminId);

        return ResponseEntity.ok(ApiResponseDTO.success(
                200,
                "Promo code updated successfully",
                response));
    }

    // UPDATE PROMO CODE STATUS

    @PatchMapping("/{promoCodeId}/status")
    public ResponseEntity<ApiResponseDTO<Void>>
            updatePromoCodeStatus(

                    @PathVariable("promoCodeId") Long promoCodeId,
                    @Valid @RequestBody CampaignStatusRequestDTO request,
                    @RequestHeader("adminId") String adminId) {

        validatePromoCodeId(promoCodeId);
        validateAdminId(adminId);

        promoCodeService.updatePromoCodeStatus(
                promoCodeId, request, adminId);

        return ResponseEntity.ok(ApiResponseDTO.success(
                200,
                "Promo code status updated successfully",
                null));
    }

    // DELETE OR ARCHIVE PROMO CODE

    @DeleteMapping("/{promoCodeId}")
    public ResponseEntity<ApiResponseDTO<Void>>
            archivePromoCode(

                    @PathVariable("promoCodeId") Long promoCodeId,
                    @RequestHeader("adminId") String adminId) {

        validatePromoCodeId(promoCodeId);
        validateAdminId(adminId);

        promoCodeService.archivePromoCode(promoCodeId, adminId);

        return ResponseEntity.ok(ApiResponseDTO.success(
                200,
                "Promo code archived successfully",
                null));
    }

    // PROMO CODE DASHBOARD SUMMARY

    @GetMapping("/summary")
    public ResponseEntity<ApiResponseDTO<PromoCodeSummaryDTO>>
            getPromoCodeSummary() {

        PromoCodeSummaryDTO response =
                promoCodeService.getPromoCodeSummary();

        return ResponseEntity.ok(ApiResponseDTO.success(
                200,
                "Promo code summary fetched successfully",
                response));
    }

    // GET REFERRAL TRACKING DETAILS

    @GetMapping("/{promoCodeId}/referrals")
    public ResponseEntity<ApiResponseDTO<List<ReferralTrackingDTO>>>
            getReferrals(

                    @PathVariable("promoCodeId") Long promoCodeId) {

        validatePromoCodeId(promoCodeId);

        List<ReferralTrackingDTO> response =
                promoCodeService.getReferrals(promoCodeId);

        return ResponseEntity.ok(ApiResponseDTO.success(
                200,
                "Referral details fetched successfully",
                response));
    }

    // VALIDATE ADMIN ID

    private void validateAdminId(String adminId) {

        if (adminId == null || adminId.isBlank()) {

            throw new BadRequestException(
                    "Admin ID is required");
        }
    }

    // VALIDATE PROMO CODE ID

    private void validatePromoCodeId(Long promoCodeId) {

        if (promoCodeId == null || promoCodeId <= 0) {

            throw new BadRequestException(
                    "Promo code ID must be greater than zero");
        }
    }
}