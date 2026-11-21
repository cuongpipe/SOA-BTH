package com.example.reportservice.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class OrderReportRequest {
    private Integer orderId;
    private BigDecimal totalCost;
}
