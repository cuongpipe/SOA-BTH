package com.example.reportservice.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductReportRequest {
    private Integer orderReportId;
    private Integer productId;
    private BigDecimal cost;
    private BigDecimal unitCost;
}
