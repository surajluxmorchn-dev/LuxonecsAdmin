
package app.controller;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import app.dto.FailedPaymentInsight;
import app.dto.FailedPaymentRecove;
import app.dto.FailedPaymentSummary;
import app.service.PaymentService;

@RestController
@RequestMapping("/api/admin")
public class FailedPaymentController {

        private final PaymentService paymentService;

        public FailedPaymentController(PaymentService paymentService) {
                this.paymentService = paymentService;
        }

        @GetMapping("/payments/failed/summary")
        public FailedPaymentSummary getFailedPaymentSummary() {
                return paymentService.getFailedPaymentSummary();
        }

        @GetMapping("/payments/failed")
        public ResponseEntity<?> getFailedPayments(
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size,
                        @RequestParam(required = false) String transactionId,
                        @RequestParam(required = false) String customerName,
                        @RequestParam(required = false) String gateway,
                        @RequestParam(required = false) String paymentMethod,
                        @RequestParam(required = false) String startDate,
                        @RequestParam(required = false) String endDate,
                        @RequestParam(defaultValue = "paymentDate") String sortBy,
                        @RequestParam(defaultValue = "desc") String sortDir) {

                if (page < 0) {
                        return ResponseEntity.badRequest()
                                        .body("Page number cannot be negative");
                }

                if (size < 1 || size > 100) {
                        return ResponseEntity.badRequest()
                                        .body("Page size must be between 1 and 100");
                }

                try {
                        LocalDate start = startDate != null
                                        ? LocalDate.parse(startDate)
                                        : null;
                        LocalDate end = endDate != null
                                        ? LocalDate.parse(endDate)
                                        : null;

                        if (start != null && end != null && start.isAfter(end)) {
                                return ResponseEntity.badRequest()
                                                .body("startDate cannot be after endDate");
                        }

                } catch (DateTimeParseException e) {
                        return ResponseEntity.badRequest()
                                        .body("Invalid date format. Use yyyy-MM-dd");
                }

                return ResponseEntity.ok(
                                paymentService.getFailedPaymentsPaginated(
                                                page, size,
                                                transactionId, customerName,
                                                gateway, paymentMethod,
                                                startDate, endDate,
                                                sortBy, sortDir));
        }

        @GetMapping("/payments/failed/trends")
        public ResponseEntity<?> getFailedPaymentTrends(
                        @RequestParam(required = false) String startDate,
                        @RequestParam(required = false) String endDate) {

                try {
                        LocalDate start = startDate != null
                                        ? LocalDate.parse(startDate)
                                        : null;
                        LocalDate end = endDate != null
                                        ? LocalDate.parse(endDate)
                                        : null;

                        if (start != null && end != null && start.isAfter(end)) {
                                return ResponseEntity.badRequest()
                                                .body("startDate cannot be after endDate");
                        }

                        return ResponseEntity.ok(
                                        paymentService.getFailedPaymentTrends(start, end));

                } catch (DateTimeParseException e) {
                        return ResponseEntity.badRequest()
                                        .body("Invalid date format. Use yyyy-MM-dd");
                }
        }

        @GetMapping("/payments/failed/errors")
        public ResponseEntity<?> getFailedPaymentErrors(
                        @RequestParam(required = false) String startDate,
                        @RequestParam(required = false) String endDate) {

                try {
                        LocalDate start = startDate != null
                                        ? LocalDate.parse(startDate)
                                        : null;
                        LocalDate end = endDate != null
                                        ? LocalDate.parse(endDate)
                                        : null;

                        if (start != null && end != null && start.isAfter(end)) {
                                return ResponseEntity.badRequest()
                                                .body("startDate cannot be after endDate");
                        }

                        return ResponseEntity.ok(
                                        paymentService.getFailedPaymentErrors(start, end));

                } catch (DateTimeParseException e) {
                        return ResponseEntity.badRequest()
                                        .body("Invalid date format. Use yyyy-MM-dd");
                }
        }

        @GetMapping("/payments/failed/insights")
        public ResponseEntity<List<FailedPaymentInsight>> getFailedPaymentInsights() {
                return ResponseEntity.ok(
                                paymentService.getFailedPaymentInsights());
        }

        @GetMapping("/payments/failed/recovery")
        public ResponseEntity<FailedPaymentRecove> getFailedPaymentRecovery() {
                return ResponseEntity.ok(
                                paymentService.getFailedPaymentRecovery());
        }

        @GetMapping(value = "/payments/failed/export", produces = "text/csv")
        public ResponseEntity<String> exportFailedPayments(
                        @RequestParam(required = false) String transactionId,
                        @RequestParam(required = false) String customerName,
                        @RequestParam(required = false) String gateway,
                        @RequestParam(required = false) String paymentMethod,
                        @RequestParam(required = false) String startDate,
                        @RequestParam(required = false) String endDate) {

                String csv = paymentService.exportFailedPaymentsCsv(
                                transactionId,
                                customerName,
                                gateway,
                                paymentMethod,
                                startDate,
                                endDate);

                return ResponseEntity.ok()
                                .header("Content-Disposition",
                                                "attachment; filename=failed_payments.csv")
                                .contentType(MediaType.valueOf("text/csv"))
                                .body(csv);
        }
}
