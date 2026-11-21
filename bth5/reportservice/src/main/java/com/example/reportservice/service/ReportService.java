package com.example.reportservice.service;

import com.example.reportservice.dto.*;
import com.example.reportservice.entity.OrderReport;
import com.example.reportservice.entity.ProductReport;
import com.example.reportservice.repository.OrderReportRepository;
import com.example.reportservice.repository.ProductReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Service
public class ReportService {

    @Autowired
    private OrderReportRepository orderReportRepository;

    @Autowired
    private ProductReportRepository productReportRepository;

    private final RestClient restClient = RestClient.create();

    private static final String PRODUCT_SERVICE_URL = "http://localhost:8081/products";
    private static final String ORDER_SERVICE_URL = "http://localhost:8082/orders";

    // ==================== HELPER GỌI SANG SERVICE KHÁC ====================

    public ProductDTO fetchProduct(Integer productId, String authHeader) {
        try {
            return restClient.get()
                    .uri(PRODUCT_SERVICE_URL + "/" + productId)
                    .header("Authorization", authHeader)
                    .retrieve()
                    .body(ProductDTO.class);
        } catch (HttpClientErrorException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Không tìm thấy sản phẩm ID " + productId + " bên Product Service (8081)");
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể kết nối đến Product Service (8081)");
        }
    }

    public OrderDTO fetchOrder(Integer orderId, String authHeader) {
        try {
            return restClient.get()
                    .uri(ORDER_SERVICE_URL + "/" + orderId)
                    .header("Authorization", authHeader)
                    .retrieve()
                    .body(OrderDTO.class);
        } catch (HttpClientErrorException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Không tìm thấy đơn hàng ID " + orderId + " bên Order Service (8082)");
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể kết nối đến Order Service (8082)");
        }
    }

    public List<OrderDTO> fetchAllOrders(String authHeader) {
        try {
            OrderDTO[] body = restClient.get()
                    .uri(ORDER_SERVICE_URL)
                    .header("Authorization", authHeader)
                    .retrieve()
                    .body(OrderDTO[].class);
            return body != null ? Arrays.asList(body) : Collections.emptyList();
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể lấy danh sách đơn hàng từ Order Service (8082)");
        }
    }

    // ==================== BÁO CÁO ĐƠN HÀNG ====================

    public List<OrderReport> getAllOrderReports() {
        return orderReportRepository.findAll();
    }

    public OrderReport getOrderReportById(Integer id) {
        return orderReportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy báo cáo đơn hàng ID: " + id));
    }

    @Transactional
    public OrderReport createOrderReport(OrderReportRequest req, String authHeader) {
        if (req.getOrderId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu orderId");
        }
        if (req.getTotalCost() != null && req.getTotalCost().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chi phí không được nhỏ hơn 0");
        }

        OrderDTO order = fetchOrder(req.getOrderId(), authHeader);

        BigDecimal totalRevenue = order.getTotalAmount() != null ? order.getTotalAmount() : BigDecimal.ZERO;
        BigDecimal totalCost = req.getTotalCost() != null ? req.getTotalCost() : BigDecimal.ZERO;
        BigDecimal totalProfit = totalRevenue.subtract(totalCost);

        OrderReport report = new OrderReport();
        report.setOrderId(order.getId());
        report.setTotalRevenue(totalRevenue);
        report.setTotalCost(totalCost);
        report.setTotalProfit(totalProfit);

        return orderReportRepository.save(report);
    }

    @Transactional
    public void deleteOrderReport(Integer id) {
        OrderReport report = getOrderReportById(id);
        orderReportRepository.delete(report);
    }

    // ==================== BÁO CÁO SẢN PHẨM ====================

    public List<ProductReport> getAllProductReports() {
        return productReportRepository.findAll();
    }

    public ProductReport getProductReportById(Integer id) {
        return productReportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy báo cáo sản phẩm ID: " + id));
    }

    @Transactional
    public ProductReport createProductReport(ProductReportRequest req, String authHeader) {
        if (req.getProductId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu productId");
        }
        if (req.getCost() != null && req.getCost().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chi phí không được nhỏ hơn 0");
        }
        if (req.getUnitCost() != null && req.getUnitCost().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá nhập đơn vị không được nhỏ hơn 0");
        }

        // 1. Lấy tồn kho hiện tại từ Product Service (8081)
        ProductDTO product = fetchProduct(req.getProductId(), authHeader);
        int currentStock = product.getQuantity() != null ? product.getQuantity() : 0;

        int totalSold = 0;
        BigDecimal revenue = BigDecimal.ZERO;

        // 2. Tính tổng số lượng đã bán & doanh thu từ Order Service (8082)
        if (req.getOrderReportId() != null) {
            OrderReport orderReport = getOrderReportById(req.getOrderReportId());
            OrderDTO order = fetchOrder(orderReport.getOrderId(), authHeader);

            if (order.getItems() != null) {
                for (OrderItemDTO item : order.getItems()) {
                    if (req.getProductId().equals(item.getProductId())) {
                        int qty = item.getQuantity() != null ? item.getQuantity() : 0;
                        BigDecimal itemRevenue = item.getTotalPrice() != null
                                ? item.getTotalPrice()
                                : product.getPrice().multiply(BigDecimal.valueOf(qty));
                        totalSold += qty;
                        revenue = revenue.add(itemRevenue);
                    }
                }
            }
        } else {
            // Thống kê trên tất cả đơn hàng hợp lệ (bỏ qua đơn đã hủy)
            List<OrderDTO> orders = fetchAllOrders(authHeader);
            for (OrderDTO order : orders) {
                if ("cancelled".equalsIgnoreCase(order.getStatus()) || order.getItems() == null) {
                    continue;
                }
                for (OrderItemDTO item : order.getItems()) {
                    if (req.getProductId().equals(item.getProductId())) {
                        int qty = item.getQuantity() != null ? item.getQuantity() : 0;
                        BigDecimal itemRevenue = item.getTotalPrice() != null
                                ? item.getTotalPrice()
                                : product.getPrice().multiply(BigDecimal.valueOf(qty));
                        totalSold += qty;
                        revenue = revenue.add(itemRevenue);
                    }
                }
            }
        }

        // 3. Tính chi phí & lợi nhuận
        BigDecimal cost;
        if (req.getCost() != null) {
            cost = req.getCost();
        } else if (req.getUnitCost() != null) {
            cost = req.getUnitCost().multiply(BigDecimal.valueOf(totalSold));
        } else {
            cost = BigDecimal.ZERO;
        }
        BigDecimal profit = revenue.subtract(cost);

        ProductReport report = new ProductReport();
        report.setOrderReportId(req.getOrderReportId());
        report.setProductId(product.getId());
        report.setStock(currentStock);
        report.setTotalSold(totalSold);
        report.setRevenue(revenue);
        report.setCost(cost);
        report.setProfit(profit);

        return productReportRepository.save(report);
    }

    @Transactional
    public void deleteProductReport(Integer id) {
        ProductReport report = getProductReportById(id);
        productReportRepository.delete(report);
    }
}
