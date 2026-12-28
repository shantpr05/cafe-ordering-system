// OpenAPI spec for the Cafe Ordering API.
// Swagger UI: /api-docs  (issue10 description)

const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer", minimum: 1 },
};

const badRequest = { $ref: "#/components/responses/BadRequest" };
const notFound = { $ref: "#/components/responses/NotFound" };
const conflict = { $ref: "#/components/responses/Conflict" };

const body = (schema: string, example: object) => ({
  required: true,
  content: { "application/json": { schema: { $ref: `#/components/schemas/${schema}` }, example } },
});

const ok = (description: string, schema: string, isList = false) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          status: { type: "string", example: "success" },
          message: { type: "string" },
          data: isList
            ? { type: "array", items: { $ref: `#/components/schemas/${schema}` } }
            : { $ref: `#/components/schemas/${schema}` },
        },
      },
    },
  },
});

const message = { description: "Success", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } };

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Cafe Ordering API",
    version: "1.0.0",
    description:
      "Categories, menu items and orders.\n\n" +
      "Every response has a `status` of `success` or `error`. Results are in `data`. " +
      "Errors have a `message`, and validation errors also have an `errors` list.",
  },
  servers: [{ url: "http://localhost:3000" }],
  tags: [{ name: "Health" }, { name: "Categories" }, { name: "Menu Items" }, { name: "Orders" }],

  paths: {
    "/health": {
      get: { tags: ["Health"], summary: "Check the API is running", responses: { "200": message } },
    },

    "/api/categories": {
      get: {
        tags: ["Categories"],
        summary: "List categories",
        responses: { "200": ok("List of categories", "Category", true) },
      },
      post: {
        tags: ["Categories"],
        summary: "Create a category",
        requestBody: body("CategoryInput", { name: "Hot Drinks", description: "Coffee and tea" }),
        responses: { "201": ok("Created", "Category"), "400": badRequest, "409": conflict },
      },
    },
    "/api/categories/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Categories"],
        summary: "Get a category",
        responses: { "200": ok("The category", "Category"), "400": badRequest, "404": notFound },
      },
      patch: {
        tags: ["Categories"],
        summary: "Update a category (send at least one field)",
        requestBody: body("CategoryInput", { description: "New description" }),
        responses: { "200": ok("Updated", "Category"), "400": badRequest, "404": notFound, "409": conflict },
      },
      delete: {
        tags: ["Categories"],
        summary: "Delete a category (409 if it still has menu items)",
        responses: { "200": message, "400": badRequest, "404": notFound, "409": conflict },
      },
    },

    "/api/menu-items": {
      get: {
        tags: ["Menu Items"],
        summary: "List menu items",
        parameters: [{ name: "categoryId", in: "query", schema: { type: "integer", minimum: 1 } }],
        responses: { "200": ok("List of menu items", "MenuItem", true), "400": badRequest },
      },
      post: {
        tags: ["Menu Items"],
        summary: "Create a menu item",
        requestBody: body("MenuItemInput", { categoryId: 1, name: "Cappuccino", price: 45 }),
        responses: { "201": ok("Created", "MenuItem"), "400": badRequest, "404": notFound, "409": conflict },
      },
    },
    "/api/menu-items/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Menu Items"],
        summary: "Get a menu item",
        responses: { "200": ok("The menu item", "MenuItem"), "400": badRequest, "404": notFound },
      },
      patch: {
        tags: ["Menu Items"],
        summary: "Update a menu item (send at least one field)",
        requestBody: body("MenuItemInput", { price: 50, isAvailable: false }),
        responses: { "200": ok("Updated", "MenuItem"), "400": badRequest, "404": notFound, "409": conflict },
      },
      delete: {
        tags: ["Menu Items"],
        summary: "Delete a menu item (409 if an order uses it)",
        responses: { "200": message, "400": badRequest, "404": notFound, "409": conflict },
      },
    },

    "/api/orders": {
      post: {
        tags: ["Orders"],
        summary: "Create an order",
        description: "Prices come from the menu and the total is calculated by the server. New orders are `Pending`.",
        requestBody: body("OrderInput", {
          customerName: "Anna Svensson",
          items: [{ menuItemId: 1, quantity: 2 }],
        }),
        responses: {
          "201": ok("Created", "Order"),
          "400": badRequest,
          "404": notFound, 
          "409": conflict, 
        },
      },
    },
  },

  components: {
    responses: {
      BadRequest: {
        description: "Invalid ID or request data",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: { status: "error", message: "Invalid category data", errors: [{ path: ["name"], message: "Category name is required" }] },
          },
        },
      },
      NotFound: {
        description: "Not found",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: { status: "error", message: "Category not found" },
          },
        },
      },
      Conflict: {
        description: "Conflicts with existing data",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: { status: "error", message: "A category with this name already exists" },
          },
        },
      },
    },

    schemas: {
      Message: {
        type: "object",
        properties: { status: { type: "string", example: "success" }, message: { type: "string" } },
      },
      Error: {
        type: "object",
        properties: {
          status: { type: "string", example: "error" },
          message: { type: "string" },
          errors: { type: "array", items: { type: "object" }, description: "Validation issues (400 only)" },
        },
      },

      Category: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      CategoryInput: {
        type: "object",
        properties: {
          name: { type: "string", maxLength: 100, description: "Required on create. Must be unique." },
          description: { type: "string", nullable: true },
        },
      },

      MenuItem: {
        type: "object",
        properties: {
          id: { type: "integer" },
          categoryId: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          price: { type: "string", example: "45.00" },
          isAvailable: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      MenuItemInput: {
        type: "object",
        description: "`categoryId`, `name` and `price` are required on create. Unknown fields are rejected.",
        properties: {
          categoryId: { type: "integer", minimum: 1 },
          name: { type: "string", maxLength: 150 },
          description: { type: "string", nullable: true },
          price: { type: "number", minimum: 0.01, description: "Up to 2 decimal places. A numeric string is also accepted." },
          isAvailable: { type: "boolean", default: true },
        },
      },

      OrderInput: {
        type: "object",
        required: ["customerName", "items"],
        properties: {
          customerName: { type: "string", maxLength: 100 },
          items: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              required: ["menuItemId", "quantity"],
              properties: {
                menuItemId: { type: "integer", minimum: 1 },
                quantity: { type: "integer", minimum: 1 },
              },
            },
          },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "integer" },
          customerName: { type: "string" },
          status: { type: "string", enum: ["Pending", "Preparing", "Ready", "Completed"] },
          totalAmount: { type: "string", example: "125.00" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                menuItemId: { type: "integer" },
                quantity: { type: "integer" },
                unitPrice: { type: "string", example: "45.00" },
                subtotal: { type: "string", example: "90.00" },
                menuItem: { type: "object", properties: { id: { type: "integer" }, name: { type: "string" } } },
              },
            },
          },
        },
      },
    },
  },
};
