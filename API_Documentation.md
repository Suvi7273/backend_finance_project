# API Documentation

**Base Server URL:** `http://localhost:3000`

## 🔒 Authentication

All API endpoints (except for authentication) require a valid JSON Web Token (JWT) provided in the Authorization header.

**Header Format:**
```
Authorization: Bearer <your-token>
```

### 1. Register a New User
*   **Endpoint:** `POST /api/auth/register`
*   **Access:** Public
*   **Body:**
    ```json
    {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "password": "secret123",
      "role": "analyst" // Options: "viewer", "analyst", "admin"
    }
    ```
*   **Response (201 Created):**
    ```json
    {
      "message": "User registered successfully."
    }
    ```

### 2. Login
*   **Endpoint:** `POST /api/auth/login`
*   **Access:** Public
*   **Body:**
    ```json
    {
      "email": "jane@example.com",
      "password": "secret123"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "token": "eyJhbGciOiJIUzI1...",
      "user": {
        "id": 1,
        "name": "Jane Doe",
        "email": "jane@example.com",
        "role": "analyst"
      }
    }
    ```

---

## 👥 User Management (Admin Only)

*These routes require an `admin` role.*

### 1. List All Users
*   **Endpoint:** `GET /api/users`
*   **Access:** Admin
*   **Response (200 OK):**
    ```json
    [
      {
        "id": 1,
        "name": "Admin User",
        "email": "admin@finance.com",
        "role": "admin",
        "status": "active",
        "created_at": "2024-03-01T10:00:00.000Z"
      }
    ]
    ```

### 2. Get User Details
*   **Endpoint:** `GET /api/users/:id`
*   **Access:** Admin
*   **Response (200 OK):** Returns the exact same user object format as above.

### 3. Update User Role / Status
*   **Endpoint:** `PATCH /api/users/:id`
*   **Access:** Admin
*   **Body:** (Provide one or both fields)
    ```json
    {
      "role": "analyst",
      "status": "inactive"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "message": "User updated successfully."
    }
    ```

### 4. Delete (Deactivate) User
*   **Endpoint:** `DELETE /api/users/:id`
*   **Access:** Admin
*   **Response (200 OK):**
    ```json
    {
      "message": "User deactivated successfully."
    }
    ```

---

## 💰 Financial Records

*Viewer and Analyst roles have read-only access. Admins have full CRUD permissions.*

### 1. List Records
*   **Endpoint:** `GET /api/records`
*   **Access:** All Authenticated Users
*   **Query Parameters:**
    *   `type` (Optional) — 'income' or 'expense'
    *   `category` (Optional) — Exact category string (e.g., 'Salary')
    *   `date_from` (Optional) — 'YYYY-MM-DD'
    *   `date_to` (Optional) — 'YYYY-MM-DD'
*   **Response (200 OK):**
    ```json
    {
      "data": [
        {
          "id": 10,
          "amount": "5000.00",
          "type": "income",
          "category": "Salary",
          "date": "2024-05-01T00:00:00.000Z",
          "notes": "May Salary",
          "is_deleted": 0,
          "created_by": 1,
          "created_by_name": "Admin User"
        }
      ]
    }
    ```

### 2. Get Single Record
*   **Endpoint:** `GET /api/records/:id`
*   **Access:** All Authenticated Users

### 3. Create a Record
*   **Endpoint:** `POST /api/records`
*   **Access:** Admin
*   **Body:**
    ```json
    {
      "amount": 250.50,
      "type": "expense",
      "category": "Software",
      "date": "2024-05-12",
      "notes": "Yearly subscription"
    }
    ```
*   **Response (201 Created):**
    ```json
    {
      "message": "Record created successfully.",
      "recordId": 11
    }
    ```

### 4. Update a Record
*   **Endpoint:** `PATCH /api/records/:id`
*   **Access:** Admin
*   **Body:** (Provide any fields you wish to update)
    ```json
    {
      "amount": 300.00,
      "notes": "Updated subscription price"
    }
    ```

### 5. Validate / Delete a Record
*   **Endpoint:** `DELETE /api/records/:id`
*   **Access:** Admin
*   **Response (200 OK):**
    ```json
    {
      "message": "Record deleted successfully."
    }
    ```

---

## 📊 Dashboard Analytics

*All authenticated users can access the dashboard aggregations.*

### 1. Overall Summary
*   **Endpoint:** `GET /api/dashboard/summary`
*   **Response (200 OK):**
    ```json
    {
      "total_income": 15000.00,
      "total_expenses": 8200.00,
      "net_balance": 6800.00,
      "total_records": 42
    }
    ```

### 2. Totals By Category
*   **Endpoint:** `GET /api/dashboard/by-category`
*   **Response (200 OK):**
    ```json
    [
      {
        "category": "Salary",
        "type": "income",
        "total": "15000.00",
        "count": 3
      },
      {
        "category": "Software",
        "type": "expense",
        "total": "300.00",
        "count": 1
      }
    ]
    ```

### 3. Monthly Trends
*   **Endpoint:** `GET /api/dashboard/monthly-trends`
*   **Description:** Gives an aggregated un-pivoted 12-month trailing timeline.
*   **Response (200 OK):**
    ```json
    [
      { "month": "2024-04", "type": "income", "total": "5000.00" },
      { "month": "2024-04", "type": "expense", "total": "1200.00" },
      { "month": "2024-05", "type": "income", "total": "5000.00" }
    ]
    ```

### 4. Recent Transactions
*   **Endpoint:** `GET /api/dashboard/recent`
*   **Description:** Quick fetch of the 10 most recent transactions.
*   **Response (200 OK):** Array of Record objects (Identical format to `GET /api/records` list objects).
