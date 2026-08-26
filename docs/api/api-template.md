# [API Name]

> **Mô tả ngắn:** Tên API và chức năng chính của API.
>
> Ví dụ: `Login API` — Cho phép người dùng đăng nhập vào hệ thống.

---

## 1. Overview

> Cung cấp thông tin tổng quan để nhanh chóng xác định API này thuộc chức năng nào, ai sử dụng và trạng thái thực hiện.

| Field      | Value |
| ---------- | ----- |
| Feature ID |       |
| Module     |       |
| API        |       |
| Actor      |       |
| Priority   |       |
| Status     |       |

---

## 2. Purpose

> Mô tả mục đích của API: API được tạo ra để làm gì, giải quyết chức năng nào và kết quả mong muốn là gì.

[Viết mô tả mục đích của API tại đây.]

---

## 3. Requirements

> Xác định các điều kiện mà API phải đáp ứng, bao gồm điều kiện đầu vào và các quy tắc nghiệp vụ.

### 3.1. Input Validation

> Liệt kê các quy tắc kiểm tra dữ liệu đầu vào. Phần này được dùng làm căn cứ để viết validation schema, ví dụ Zod, và xây dựng test cases.

#### [Field Name]

| Rule           | Requirement |
| -------------- | ----------- |
| Type           |             |
| Required       |             |
| Format         |             |
| Min Length     |             |
| Max Length     |             |
| Allowed Values |             |
| Other Rules    |             |

> Chỉ ghi những rule thực sự áp dụng cho field.

---

### 3.2. Business Rules

> Liệt kê các quy tắc nghiệp vụ mà hệ thống phải tuân theo khi xử lý API. Không mô tả chi tiết cách code hoặc implementation.

| ID         | Rule |
| ---------- | ---- |
| BR-XXX-001 |      |
| BR-XXX-002 |      |

---

## 4. API Specification

> Mô tả đầy đủ cách client gọi API: gọi đến đâu, cần chuẩn bị gì, gửi dữ liệu gì và nhận kết quả thành công như thế nào.

### 4.1. Endpoint

> Xác định HTTP Method và đường dẫn của API.

| Method | URL |
| ------ | --- |
|        |     |

Ví dụ:

```http
POST /api/v1/example
```

---

### 4.2. Required Configuration

> Liệt kê các dữ liệu hoặc cấu hình cần thiết để gọi API nhưng không thuộc Body, Path Parameters hoặc Query Parameters.

| Requirement   | Required | Value | Description |
| ------------- | -------- | ----- | ----------- |
| Authorization |          |       |             |
| Bearer Token  |          |       |             |
| Cookie        |          |       |             |
| Content-Type  |          |       |             |
| Other Headers |          |       |             |

> Ví dụ: `Authorization: Bearer <access_token>`, Cookie chứa Refresh Token hoặc `Content-Type: application/json`.

---

### 4.3. Body

> Mô tả dữ liệu được gửi trong Request Body. Bao gồm ví dụ JSON và bảng giải thích các field.

#### JSON Example

```json
{
  "field": "value"
}
```

#### Fields

| Field   | Type | Required | Description |
| ------- | ---- | -------- | ----------- |
| `field` |      |          |             |

> Nếu API không có Request Body, ghi `None`.

---

### 4.4. Params

> Mô tả các Path Parameters được truyền trực tiếp trong URL.

Ví dụ:

```http
GET /api/v1/resources/{id}
```

#### Parameters

| Parameter | Type | Required | Description |
| --------- | ---- | -------- | ----------- |
| `id`      |      | Yes      |             |

> Nếu API không có Path Parameters, ghi `None`.

---

### 4.5. Query

> Mô tả các Query Parameters được truyền sau dấu `?` trên URL, thường dùng cho tìm kiếm, lọc, phân trang hoặc sắp xếp.

Ví dụ:

```http
GET /api/v1/resources?page=1&limit=10
```

#### Parameters

| Parameter | Type    | Required | Default | Description |
| --------- | ------- | -------- | ------- | ----------- |
| `page`    | integer | No       | `1`     |             |
| `limit`   | integer | No       | `10`    |             |

> Nếu API không có Query Parameters, ghi `None`.

---

### 4.6. Success Response

> Mô tả kết quả API trả về khi xử lý thành công, bao gồm HTTP Status Code, JSON Response và ý nghĩa của các trường dữ liệu.

**Status Code:** `[Status Code]`

#### Response

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

#### Response Fields

| Field     | Type    | Description |
| --------- | ------- | ----------- |
| `success` | boolean |             |
| `message` | string  |             |
| `data`    | object  |             |

> Chỉ liệt kê các field thực tế xuất hiện trong response.

---

## 5. Error Responses

> Liệt kê các trường hợp API có thể xử lý thất bại. Mỗi lỗi phải thể hiện rõ Status Code, điều kiện xảy ra và Response trả về.

### 5.1. Validation Error

> Lỗi xảy ra khi dữ liệu đầu vào không đáp ứng các quy tắc tại mục `3.1. Input Validation`.

**Status Code:** `400 Bad Request`

**When:**

- [Điều kiện gây ra lỗi]

**Response:**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "errors": {}
}
```

---

### 5.2. [Error Name]

> Mô tả ngắn gọn loại lỗi.

**Status Code:** `[Status Code]`

**When:**

- [Điều kiện gây ra lỗi]

**Response:**

```json
{
  "success": false,
  "code": "[ERROR_CODE]",
  "message": "[Error message]"
}
```

---

## 6. Diagrams

> Minh họa trực quan luồng xử lý của API và sự tương tác giữa các thành phần trong hệ thống.

### 6.1. Activity Diagram

> Mô tả luồng xử lý nghiệp vụ của API theo thứ tự từ khi nhận request đến khi trả response, bao gồm các điều kiện và nhánh thành công/thất bại.

```mermaid
flowchart TD
    A([Start]) --> B[Receive Request]
    B --> C[Validate Input]
    C --> D{Valid?}

    D -- No --> E[Return Error Response]
    D -- Yes --> F[Process Business Logic]
    F --> G[Return Success Response]
    G --> H([End])
```

---

### 6.2. Sequence Diagram

> Mô tả sự tương tác giữa Client và các thành phần của hệ thống trong quá trình xử lý API.

```mermaid
sequenceDiagram
    actor Client
    participant Controller
    participant Service
    participant Repository
    participant Database

    Client->>Controller: HTTP Request
    Controller->>Controller: Validate Input
    Controller->>Service: Process Request
    Service->>Repository: Access Data
    Repository->>Database: Query

    Database-->>Repository: Result
    Repository-->>Service: Result
    Service-->>Controller: Process Result
    Controller-->>Client: HTTP Response
```
