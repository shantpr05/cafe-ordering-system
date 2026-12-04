CREATE TABLE "Categories" (
  "id"          SERIAL PRIMARY KEY,
  "name"        VARCHAR(100) NOT NULL UNIQUE,
  "description" TEXT,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "MenuItems" (
  "id"          SERIAL PRIMARY KEY,
  "categoryId"  INTEGER NOT NULL
                REFERENCES "Categories" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "name"        VARCHAR(150) NOT NULL,
  "description" TEXT,
  "price"       DECIMAL(10,2) NOT NULL CHECK ("price" > 0),
  "isAvailable" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TYPE "enum_Orders_status" AS ENUM ('Pending', 'Preparing', 'Ready', 'Completed');

CREATE TABLE "Orders" (
  "id"           SERIAL PRIMARY KEY,
  "customerName" VARCHAR(100) NOT NULL,
  "status"       "enum_Orders_status" NOT NULL DEFAULT 'Pending',
  "totalAmount"  DECIMAL(10,2) NOT NULL,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "OrderItems" (
  "id"         SERIAL PRIMARY KEY,
  "orderId"    INTEGER NOT NULL
               REFERENCES "Orders" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "menuItemId" INTEGER NOT NULL
               REFERENCES "MenuItems" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "quantity"   INTEGER NOT NULL CHECK ("quantity" > 0),
  "unitPrice"  DECIMAL(10,2) NOT NULL,
  "subtotal"   DECIMAL(10,2) NOT NULL
);
