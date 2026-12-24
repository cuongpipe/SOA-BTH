# Hướng dẫn chạy & Danh sách API (BTH2, BTH3, BTH4, BTH5 & BTH6)

## 1. Cách chạy nhanh

* **Chạy Auth Service (BTH2 - Port 8080):**
  ```bash
  cd SOA-BTH/bth2/jwt-demo
  ./mvnw spring-boot:run
  ```

* **Chạy Product Service (BTH3 - Port 8081):**
  ```bash
  cd SOA-BTH/bth3/productservice
  ./mvnw spring-boot:run
  ```

* **Chạy Order Service (BTH4 - Port 8082):**
  ```bash
  cd SOA-BTH/bth4/orderservice
  ./mvnw spring-boot:run
  ```

* **Chạy Report Service (BTH5 - Port 8083):**
  ```bash
  cd SOA-BTH/bth5/reportservice
  ./mvnw spring-boot:run
  ```

* **Chạy BTH6 Web Client (Port 5500):**
  ```bash
  cd SOA-BTH/bth6/client
  python -m http.server 5500
  ```
  Mở trình duyệt: `http://localhost:5500/`

---

## Swagger / OpenAPI UI

| Service | Swagger UI |
|---|---|
| Auth Service (8080) | http://localhost:8080/swagger-ui/index.html |
| Product Service (8081) | http://localhost:8081/swagger-ui/index.html |
| Order Service (8082) | http://localhost:8082/swagger-ui/index.html |
| Report Service (8083) | http://localhost:8083/swagger-ui/index.html |

---

## Tài khoản mặc định (Auth Service - BTH2)

Mật khẩu được mã hóa bằng **BCrypt** (lưu trong DB `auth_db.users`).

| Username | Password (plain) |
|---|---|
| `cuong` | `123` |
| `admin` | `123456` |

---

## 2. Endpoints BTH2 - Auth Service (`http://localhost:8080`)

* **`POST /register`** — Đăng ký tài khoản mới (Không cần Token)
  * Body (JSON):
    ```json
    {"userName": "cuong", "password": "123"}
    ```

* **`POST /login`** — Đăng nhập lấy JWT Token (Không cần Token)
  * Body (JSON):
    ```json
    {"userName": "cuong", "password": "123"}
    ```

* **`GET /auth`** — Kiểm tra tính hợp lệ của Token (Bắt buộc Token)
  * Header: `Authorization: Bearer <token>`

---

## 3. Endpoints BTH3 - Product Service (`http://localhost:8081`)

> **Lưu ý:** Tất cả API bên dưới đều yêu cầu Header `Authorization: Bearer <token>` (xác thực qua Auth Service).

* **`GET /products`** — Lấy danh sách tất cả sản phẩm

* **`GET /products/{id}`** — Lấy thông tin chi tiết 1 sản phẩm theo ID

* **`POST /products`** — Thêm sản phẩm mới
  * Body (JSON):
    ```json
    {"name": "Laptop", "description": "Dell", "price": 25000000, "quantity": 10}
    ```

* **`PUT /products/{id}`** — Cập nhật thông tin sản phẩm theo ID
  * Body (JSON):
    ```json
    {"name": "Laptop Pro", "description": "Dell", "price": 28000000, "quantity": 5}
    ```

* **`DELETE /products/{id}`** — Xóa sản phẩm theo ID

---

## 4. Endpoints BTH4 - Order Service (`http://localhost:8082`)

> **Lưu ý:** Tất cả API bên dưới đều yêu cầu Header `Authorization: Bearer <token>` (xác thực qua Auth Service cổng `8080` và kiểm tra tồn kho qua Product Service cổng `8081`).

### Quản lý đơn hàng (`/orders`)

* **`GET /orders`** — Lấy danh sách tất cả đơn hàng

* **`GET /orders/{id}`** — Lấy thông tin chi tiết 1 đơn hàng theo ID

* **`POST /orders`** — Tạo đơn hàng mới (tự động kiểm tra và trừ tồn kho)
  * Body (JSON):
    ```json
    {
      "customerName": "Long Quốc Cường",
      "customerEmail": "cuong4651050032@st.qnu.edu.vn",
      "items": [
        {"productId": 1, "quantity": 1},
        {"productId": 2, "quantity": 2}
      ]
    }
    ```

* **`PUT /orders/{id}`** — Cập nhật trạng thái đơn hàng (`pending`, `completed`, `cancelled`)
  * Body (JSON):
    ```json
    {"status": "completed"}
    ```

* **`DELETE /orders/{id}`** — Xóa đơn hàng theo ID

### Quản lý chi tiết đơn hàng (`/order_items`)

* **`GET /order_items`** — Lấy danh sách tất cả mặt hàng trong các đơn hàng

* **`GET /order_items/{id}`** — Lấy thông tin chi tiết 1 mặt hàng theo ID

* **`POST /order_items`** — Thêm mặt hàng mới vào đơn hàng có sẵn
  * Body (JSON):
    ```json
    {"orderId": 1, "productId": 3, "quantity": 1}
    ```

* **`PUT /order_items/{id}`** — Cập nhật mặt hàng trong đơn hàng
  * Body (JSON):
    ```json
    {"productId": 3, "quantity": 2}
    ```

* **`DELETE /order_items/{id}`** — Xóa mặt hàng khỏi đơn hàng


## 5. Endpoints BTH5 - Report Service (`http://localhost:8083`)

> **Lưu ý:** Tất cả API bên dưới đều yêu cầu Header `Authorization: Bearer <token>` (xác thực qua Auth Service cổng `8080`, lấy dữ liệu tồn kho từ Product Service cổng `8081` và dữ liệu bán hàng từ Order Service cổng `8082`).

### Quản lý báo cáo đơn hàng (`/reports/orders`)

* **`GET /reports/orders`** — Lấy danh sách tất cả báo cáo theo đơn hàng

* **`GET /reports/orders/{id}`** — Lấy chi tiết báo cáo cho một đơn hàng theo ID

* **`POST /reports/orders`** — Tạo báo cáo đơn hàng mới (tự động lấy doanh thu từ Order Service và tính lợi nhuận)
  * Body (JSON):
    ```json
    {
      "orderId": 1,
      "totalCost": 20000000
    }
    ```

* **`DELETE /reports/orders/{id}`** — Xóa báo cáo đơn hàng theo ID

### Quản lý báo cáo sản phẩm (`/reports/products`)

* **`GET /reports/products`** — Lấy danh sách tất cả báo cáo theo sản phẩm

* **`GET /reports/products/{id}`** — Lấy chi tiết báo cáo cho một sản phẩm theo ID

* **`POST /reports/products`** — Tạo báo cáo sản phẩm mới (thống kê tồn kho, số lượng đã bán, doanh thu, chi phí và lợi nhuận)
  * Body (JSON) — Báo cáo sản phẩm gắn với báo cáo đơn hàng:
    ```json
    {
      "orderReportId": 1,
      "productId": 1,
      "cost": 20000000
    }
    ```
  * *(Hoặc bỏ `orderReportId` nếu muốn thống kê tổng hợp sản phẩm trên tất cả đơn hàng hợp lệ)*

* **`DELETE /reports/products/{id}`** — Xóa báo cáo sản phẩm theo ID



# Ảnh chụp màn hình

## Bài thực hành số 2 (Auth Service)

* **Đăng ký tài khoản (`POST /register`):**
  ![Register](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth2/register.png)

* **Đăng nhập lấy JWT Token (`POST /login`):**
  ![Login](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth2/login.png)

* **Kiểm tra xác thực Token (`GET /auth`):**
  ![Auth](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth2/auth.png)

---

## Bài thực hành số 3 (Product Service)

* **Thêm sản phẩm mới (`POST /products`):**
  ![Add New Product](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth3/add-new-product.png)

* **Lấy danh sách tất cả sản phẩm (`GET /products`):**
  ![Get All Products](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth3/get-all-products.png)

* **Lấy chi tiết một sản phẩm (`GET /products/{id}`):**
  ![Get A Product](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth3/get-a-product.png)

* **Cập nhật thông tin sản phẩm (`PUT /products/{id}`):**
  ![Update Product](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth3/update-product.png)

---

## Bài thực hành số 4 (Order Service)

* **Lấy danh sách tất cả đơn hàng (`GET /orders`):**
  ![Get All Orders](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/getds-tatca-donhang.png)

* **Lấy chi tiết một đơn hàng (`GET /orders/{id}`):**
  ![Get Order By ID](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/get-1-donhang.png)

* **Cập nhật trạng thái đơn hàng (`PUT /orders/{id}`):**
  ![Update Order Status](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/update-status-donhang.png)

* **Xóa đơn hàng (`DELETE /orders/{id}`):**
  ![Delete Order](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/xoa-donhang.png)

* **Lấy danh sách tất cả mặt hàng trong đơn (`GET /order_items`):**
  ![Get All Order Items](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/layds-tatca-mathang.png)

* **Lấy chi tiết một mặt hàng (`GET /order_items/{id}`):**
  ![Get Order Item By ID](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/lay-chitiet-1-mathang.png)

* **Thêm mặt hàng mới vào đơn hàng (`POST /order_items`):**
  ![Add Order Item](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/them-mat-hang-moi-vao-donhang.png)

* **Cập nhật mặt hàng trong đơn hàng (`PUT /order_items/{id}`):**
  ![Update Order Item](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/update-thongtin-1-mathang.png)

* **Xóa mặt hàng khỏi đơn hàng (`DELETE /order_items/{id}`):**
  ![Delete Order Item](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth4/xoa-1-mathang-khoi-donhang.png)


---

## Bài thực hành số 5 (Report Service)

* **Lấy danh sách tất cả báo cáo đơn hàng (`GET /reports/orders`):**
  ![Get All Order Reports](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth5/getds-tatca-baocao-donhang.png)

* **Lấy chi tiết một báo cáo đơn hàng (`GET /reports/orders/{id}`):**
  ![Get Order Report By ID](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth5/get-1-baocao-donhang.png)

* **Tạo báo cáo đơn hàng mới (`POST /reports/orders`):**
  ![Create Order Report](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth5/post-baocao-donhang.png)

* **Xóa báo cáo đơn hàng (`DELETE /reports/orders/{id}`):**
  ![Delete Order Report](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth5/xoa-baocao-donhang.png)

* **Lấy danh sách tất cả báo cáo sản phẩm (`GET /reports/products`):**
  ![Get All Product Reports](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth5/getds-tatca-baocao-sanpham.png)

* **Lấy chi tiết một báo cáo sản phẩm (`GET /reports/products/{id}`):**
  ![Get Product Report By ID](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth5/get-1-baocao-sanpham.png)

* **Tạo báo cáo sản phẩm mới (`POST /reports/products`):**
  ![Create Product Report](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth5/post-baocao-sanpham.png)

## Bài thực hành số 6 (Web Client & Swagger)

### Swagger UI (Auth Service)
* **Swagger Auth Service — POST /login (HTTP 200 + JWT):**
  ![Swagger Auth](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-auth-8080.png)
* **Swagger Auth — Authorize modal (token filled):**
  ![Swagger Auth Authorize](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-auth-authorize.png)
* **Swagger Auth — GET /auth (HTTP 200 via fetch patch):**
  ![Swagger Auth Check](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-auth-check.png)

### Swagger UI (Product / Order / Report)
* **Swagger Product Service — GET /products (HTTP 200 + JSON):**
  ![Swagger Product](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-product-8081.png)
* **Swagger Product — POST /products & PUT /products/{id} (HTTP 200 + JSON):**
  ![Swagger Product Post/Put](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-product-post-put.png)
* **Swagger Order Service — GET /orders (HTTP 200 + JSON):**
  ![Swagger Order](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-order-8082.png)
* **Swagger Order — POST /orders & PUT /orders/{id} status (HTTP 200 + JSON):**
  ![Swagger Order Post/Put](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-order-post.png)
* **Swagger Report Service — GET /reports/orders (HTTP 200 + JSON):**
  ![Swagger Report](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-report-8083.png)
* **Swagger Report — GET /reports/products (HTTP 200 + JSON):**
  ![Swagger Report Products](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/swagger/swagger-report-products.png)

### Web Client (BTH6)
* **Đăng nhập lấy JWT Token:**
  ![Login JWT](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/client/dang-nhap-lay-jwt.png)
* **Danh sách sản phẩm:**
  ![Product List](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/client/danh-sach-san-pham.png)
* **Tạo đơn hàng và trừ kho:**
  ![Create Order](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/client/tao-don-hang-va-tru-kho.png)
* **Cập nhật trạng thái đơn hàng:**
  ![Update Order Status](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/client/cap-nhat-trang-thai-don-hang.png)
* **Tạo và xem báo cáo:**
  ![Create View Report](https://github.com/cuongpipe/SOA-BTH/blob/main/sreenshoot/bth6/client/tao-va-xem-bao-cao.png)