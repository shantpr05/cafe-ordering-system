import { sequelize } from "../config/database";
import { Category } from "./Category";
import { MenuItem } from "./MenuItem";
import { Order, ORDER_STATUSES, OrderStatus } from "./Order";
import { OrderItem } from "./OrderItem";

// Category 1 - N MenuItem
Category.hasMany(MenuItem, {
  foreignKey: { name: "categoryId", allowNull: false },
  as: "menuItems",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});
MenuItem.belongsTo(Category, {
  foreignKey: { name: "categoryId", allowNull: false },
  as: "category",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

// Order 1 - N OrderItem
Order.hasMany(OrderItem, {
  foreignKey: { name: "orderId", allowNull: false },
  as: "items",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
OrderItem.belongsTo(Order, {
  foreignKey: { name: "orderId", allowNull: false },
  as: "order",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

// MenuItem 1 - N OrderItem
MenuItem.hasMany(OrderItem, {
  foreignKey: { name: "menuItemId", allowNull: false },
  as: "orderItems",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});
OrderItem.belongsTo(MenuItem, {
  foreignKey: { name: "menuItemId", allowNull: false },
  as: "menuItem",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

export { sequelize, Category, MenuItem, Order, OrderItem, ORDER_STATUSES };
export type { OrderStatus };
