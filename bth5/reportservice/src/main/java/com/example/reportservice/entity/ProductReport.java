package com.example.reportservice.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Table(name = "product_reports")
@Data
public class ProductReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "order_report_id")
    private Integer orderReportId;

    @Column(name = "product_id", nullable = false)
    private Integer productId;

    @Column(name = "stock")
    private Integer stock = 0;

    @Column(name = "total_sold")
    private Integer totalSold = 0;

    @Column(precision = 10, scale = 2)
    private BigDecimal revenue = BigDecimal.ZERO;

    @Column(precision = 10, scale = 2)
    private BigDecimal cost = BigDecimal.ZERO;

    @Column(precision = 10, scale = 2)
    private BigDecimal profit = BigDecimal.ZERO;
}
