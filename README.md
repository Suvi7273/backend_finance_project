# Finance Dashboard Backend

Welcome to the Finance Dashboard Backend! This is a clean, role-based REST API designed to efficiently manage financial records and provide aggregated dashboard analytics. 

**Tech Stack:** Node.js, Express.js, MySQL

---

## 🚀 Setup & Installation

Follow these steps to get the project running locally:

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
We've set up an environment template. You need to create your own `.env` file based on it:
```bash
cp .env .env.local
```
*Note: Make sure to open your local `.env` file to configure your specific MySQL database credentials and set a secure `JWT_SECRET`.*

### 3. Database Initialization
Before running the app, you need to create the database tables and seed the initial admin account. Run the provided schema file against your MySQL instance:
```bash
mysql -u root -p < schema.sql
```

### 4. Start the Application
For local development (this uses `nodemon` for hot-reloading when you change code):
```bash
npm run dev
```

For production environments:
```bash
npm start
```

The server will be spinning up on `http://localhost:3000`.

### Default Admin Account
Once the database is seeded successfully, you can immediately log in using:
- **Email:** `admin@finance.com`
- **Password:** `admin123`

*(Important: Please alter this password immediately upon deploying to a real environment!)*

---

## 📖 API Reference

All protected routes require an authorization header formatted exactly like this:
`Authorization: Bearer <your-jwt-token>`

### Authentication

*   **`POST /api/auth/register`** (Public)
    Creates a new user account. Accepts `name`, `email`, `password`, and `role`.
*   **`POST /api/auth/login`** (Public)
    Authenticates a user via `email` and `password`. On success, it returns a JWT token alongside the user's basic profile.

### User Management (Admin Only)

*   **`GET /api/users`**: Retrieve a list of all registered users.
*   **`GET /api/users/:id`**: Look up profile details for a specific user by their ID.
*   **`PATCH /api/users/:id`**: Adjust a user's permissions (`role`) or switch their `status` (e.g., active vs inactive).
*   **`DELETE /api/users/:id`**: Deactivate a user account using a soft delete.

### Financial Records

*   **`GET /api/records`** (All authenticated users)
    Fetch financial records. You can refine the returned list using several query parameters:
    *   `type`: Filter by transaction type (e.g., `?type=income`)
    *   `category`: Filter by a specific category (e.g., `?category=Salary`)
    *   `date_from` / `date_to`: Filter by a date range (e.g., `?date_from=2024-01-01`)
*   **`GET /api/records/:id`** (All authenticated users)
    Retrieve a specific transactional record by its ID.
*   **`POST /api/records`** (Admin Only)
    Register a brand new income or expense transaction.
*   **`PATCH /api/records/:id`** (Admin Only)
    Modify the attributes (amount, category, date, etc.) of an existing record.
*   **`DELETE /api/records/:id`** (Admin Only)
    Remove a record from the application's view (Soft delete).

### Dashboard Analytics (All authenticated users)

*   **`GET /api/dashboard/summary`**: Returns the absolute totals for overall income, expenses, and the current net balance.
*   **`GET /api/dashboard/by-category`**: Breaks down the aggregated monetary totals grouped by exact category names.
*   **`GET /api/dashboard/monthly-trends`**: Provides a month-by-month historical breakdown of income versus expenses. 
    *Returns flat, un-pivoted rows containing the `month`, `type` (income/expense), and `total`.*
*   **`GET /api/dashboard/recent`**: Quickly fetches details of the 10 most recently created transactions.

---

## 🧠 Assumptions Made

1. **Role Trust on Signup:** We assume that the role requested during registration can be universally trusted. In a secure production environment, a public REST endpoint should only ever provision standard "viewer" accounts; promoting them to analysts or admins would be a manual operational step. We're permitting open role definitions here entirely to simplify your testing process!
2. **Immediate Activation:** We skipped implementing an email delivery and verification loop. New accounts become active and can log in the exact moment after registration succeeds.
3. **Stateless JWTs:** The authentication system strictly uses short-lived JSON Web Tokens (which expire after 7 days). We bypassed a refresh token rotation mechanism for the sake of simplicity.

---

## ⚖️ Tradeoffs Considered

- **Soft vs Hard Deletes:** We opted for "soft deletes" (via an `is_deleted` flag) for both user accounts and financial records. 
  * *Tradeoff:* While this safely preserves historical integrity and protects against accidental data loss, it adds a slight technical debt as every single read query must carefully filter out `WHERE is_deleted = 0`.
- **Direct vs Paginated Payloads:** The `listRecords` endpoint returns every single matching dataset in one payload without any cursor or offset pagination bounds. 
  * *Tradeoff:* This vastly streamlines frontend ingestion when data sets are small. However, as the table eventually grows to tens of thousands of records, throwing the entirety of the matches into memory could strain both the backend and client network speeds.
- **Flat vs Pivoted SQL Output:** Our `getMonthlyTrends` API returns raw, un-pivoted tabular rows directly from the SQL engine. 
  * *Tradeoff:* It ensures backend performance is extremely fast and the controller logic stays pristine. Conversely, this places slightly more burden on the client/frontend developer who might need to map and pivot it specifically for charting visualization libraries.
- **Monolithic Controllers over Services:** We placed all functional business logic directly inside the Express controller files route by route. 
  * *Tradeoff:* Bypassing a dedicated "Service Context" layer keeps this specific sized project remarkably easy to read and navigate. The drawback is that if the logic were to become vastly more complex, these controllers risk becoming unwieldy.
