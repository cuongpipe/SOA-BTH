package com.example.reportservice.controller;

import com.example.reportservice.dto.OrderReportRequest;
import com.example.reportservice.dto.ProductReportRequest;
import com.example.reportservice.entity.OrderReport;
import com.example.reportservice.entity.ProductReport;
import com.example.reportservice.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    // ==================== ENDPOINTS BÁO CÁO SẢN PHẨM ====================

    @GetMapping("/products")
    public ResponseEntity<List<ProductReport>> getAllProductReports() {
        return ResponseEntity.ok(reportService.getAllProductReports());
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<?> getProductReportById(@PathVariable Integer id) {
        try {
            return ResponseEntity.ok(reportService.getProductReportById(id));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        }
    }

    @PostMapping("/products")
    public ResponseEntity<?> createProductReport(@RequestBody ProductReportRequest request,
                                                 @RequestHeader("Authorization") String authHeader) {
        try {
            return new ResponseEntity<>(reportService.createProductReport(request, authHeader), HttpStatus.CREATED);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        }
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<?> deleteProductReport(@PathVariable Integer id) {
        try {
            reportService.deleteProductReport(id);
            return ResponseEntity.ok("Đã xóa báo cáo sản phẩm thành công");
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        }
    }

    // ==================== ENDPOINTS BÁO CÁO ĐƠN HÀNG ====================

    @GetMapping("/orders")
    public ResponseEntity<List<OrderReport>> getAllOrderReports() {
        return ResponseEntity.ok(reportService.getAllOrderReports());
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<?> getOrderReportById(@PathVariable Integer id) {
        try {
            return ResponseEntity.ok(reportService.getOrderReportById(id));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        }
    }

    @PostMapping("/orders")
    public ResponseEntity<?> createOrderReport(@RequestBody OrderReportRequest request,
                                               @RequestHeader("Authorization") String authHeader) {
        try {
            return new ResponseEntity<>(reportService.createOrderReport(request, authHeader), HttpStatus.CREATED);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        }
    }

    @DeleteMapping("/orders/{id}")
    public ResponseEntity<?> deleteOrderReport(@PathVariable Integer id) {
        try {
            reportService.deleteOrderReport(id);
            return ResponseEntity.ok("Đã xóa báo cáo đơn hàng thành công");
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        }
    }
}
