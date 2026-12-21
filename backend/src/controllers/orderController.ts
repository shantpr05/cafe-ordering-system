
import type { Request, Response } from "express";
import { MenuItem, Order, OrderItem, sequelize } from "../models";
import { createOrderSchema } from "../schemas/orderSchema";

// Convert a DECIMAL price string into integer cents.
const priceToCents = (price: string): bigint => {
  const [whole, fraction = ""] = price.split(".");
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
};

// Convert integer cents back into a DECIMAL string.
const centsToPrice = (cents: bigint): string => {
  const whole = cents / 100n;
  const fraction = (cents % 100n).toString().padStart(2, "0");

  return `${whole}.${fraction}`;
};

export const createOrder = async (req: Request, res: Response) => {
  // 1. Validate incoming request.
  const validation = createOrderSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      status: "error",
      message: "Invalid order data",
      errors: validation.error.issues,
    });
  }

  const { customerName, items } = validation.data;

  // Maximum value supported by DECIMAL(10,2).
  const MAX_AMOUNT_CENTS = 9999999999n;

  // 2. Start database transaction.
  const result = await sequelize.transaction(async (transaction) => {
    const menuItemIds = [...new Set(items.map(item => item.menuItemId))];

    // 3. Retrieve and lock menu items.
    const menuItems = await MenuItem.findAll({
      where: { id: menuItemIds },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    // 4. Check that all menu items exist.
    if (menuItems.length !== menuItemIds.length) {
      return {
        error: {
          statusCode: 404,
          message: "One or more menu items were not found",
        },
      };
    }

    // 5. Check menu item availability.
    const unavailableItems = menuItems.filter(item => !item.isAvailable);

    if (unavailableItems.length > 0) {
      return {
        error: {
          statusCode: 409,
          message: "One or more menu items are unavailable",
        },
      };
    }

    // 6. Create a lookup map.
    const menuItemMap = new Map(
      menuItems.map(item => [item.id, item])
    );

    let totalCents = 0n;

    // 7. Calculate order item prices and subtotals.
    const orderItemsData = items.map(item => {
      const menuItem = menuItemMap.get(item.menuItemId)!;

      const unitPriceCents = priceToCents(menuItem.price);
      const subtotalCents = unitPriceCents * BigInt(item.quantity);

      totalCents += subtotalCents;

      return {
        menuItemId: menuItem.id,
        quantity: item.quantity,
        unitPrice: centsToPrice(unitPriceCents),
        subtotal: centsToPrice(subtotalCents),
      };
    });

    // 8. Validate total amount.
    if (totalCents > MAX_AMOUNT_CENTS) {
      return {
        error: {
          statusCode: 400,
          message: "Order total exceeds the maximum supported amount",
        },
      };
    }

    const totalAmount = centsToPrice(totalCents);

    // 9. Create the order.
    const order = await Order.create(
      {
        customerName,
        totalAmount,
      },
      { transaction }
    );

    // 10. Create all order items.
    await OrderItem.bulkCreate(
      orderItemsData.map(item => ({
        ...item,
        orderId: order.id,
      })),
      { transaction }
    );

    // 11. Retrieve the completed order with its items.
    const createdOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: MenuItem,
              as: "menuItem",
              attributes: ["id", "name"],
            },
          ],
        },
      ],
      transaction,
    });

    if (!createdOrder) {
      throw new Error("Unable to retrieve the created order");
    }

    return { order: createdOrder };
  });

  // 12. Return expected validation/business errors.
  if (result.error !== undefined) {
    return res.status(result.error.statusCode).json({
      status: "error",
      message: result.error.message,
    });
  }

  // 13. Return successful response.
  return res.status(201).json({
    status: "success",
    message: "Order created successfully",
    data: result.order,
  });
};
