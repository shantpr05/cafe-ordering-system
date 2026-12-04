# Café Ordering System – Database Schema

## 1. Overview

The Café Ordering System uses PostgreSQL as its relational database and Sequelize as its ORM.

The initial version contains four main tables:

1. Categories
2. MenuItems
3. Orders
4. OrderItems

All primary keys use auto-incrementing integer IDs.

## 2. Categories

Stores the different café product categories.

| Field | Data Type | Constraints |
|---|---|---|
| id | INTEGER | Primary Key, Auto Increment |
| name | VARCHAR(100) | Required, Unique |
| description | TEXT | Optional |
| createdAt | DATE | Automatic |
| updatedAt | DATE | Automatic |

Examples: Coffee, Tea, Sandwiches, Desserts.

## 3. MenuItems

Stores the products available in the café.

| Field | Data Type | Constraints |
|---|---|---|
| id | INTEGER | Primary Key, Auto Increment |
| categoryId | INTEGER | Foreign Key, Required |
| name | VARCHAR(150) | Required |
| description | TEXT | Optional |
| price | DECIMAL(10,2) | Required, Positive |
| isAvailable | BOOLEAN | Default TRUE |
| createdAt | DATE | Automatic |
| updatedAt | DATE | Automatic |

Each menu item belongs to one category.

## 4. Orders

Stores customer order information.

| Field | Data Type | Constraints |
|---|---|---|
| id | INTEGER | Primary Key, Auto Increment |
| customerName | VARCHAR(100) | Required |
| status | ENUM | Default Pending |
| totalAmount | DECIMAL(10,2) | Required |
| createdAt | DATE | Automatic |
| updatedAt | DATE | Automatic |

Allowed order statuses:

- Pending
- Preparing
- Ready
- Completed

Customers can place orders without registering or logging in.

## 5. OrderItems

Stores the individual products included in each order.

| Field | Data Type | Constraints |
|---|---|---|
| id | INTEGER | Primary Key, Auto Increment |
| orderId | INTEGER | Foreign Key, Required |
| menuItemId | INTEGER | Foreign Key, Required |
| quantity | INTEGER | Required, Positive |
| unitPrice | DECIMAL(10,2) | Required |
| subtotal | DECIMAL(10,2) | Required |

The unitPrice represents the product price when the order was placed.

The subtotal is calculated as:

**subtotal = quantity × unitPrice**

## 6. Database Relationships

- One Category has many MenuItems.
- One MenuItem belongs to one Category.
- One Order has many OrderItems.
- One OrderItem belongs to one Order.
- One MenuItem can appear in many OrderItems.

## 7. Business Rules

1. Customers can place orders as guests.
2. Menu items must belong to an existing category.
3. Only available menu items can be ordered.
4. Order quantities must be positive integers.
5. The backend calculates all order prices and totals.
6. The original unit price is stored in OrderItems.
7. New orders start with Pending status.
8. Orders must follow valid status transitions.
9. An order and its order items must be saved within one database transaction.
10. Categories and menu items referenced by existing records must not be deleted in a way that breaks historical data.

## 8. Price Calculation Example

| Product | Quantity | Unit Price | Subtotal |
|---|---:|---:|---:|
| Cappuccino | 2 | 40.00 | 80.00 |
| Sandwich | 1 | 65.00 | 65.00 |
| Cake | 2 | 35.00 | 70.00 |
| **Total** | **5** | | **215.00 SEK** |

The backend calculates the total amount using the stored order item subtotals.

## 9. Technology

- Database: PostgreSQL
- ORM: Sequelize
- Backend: Node.js, Express and TypeScript

---

**Status:** Approved by the project team.