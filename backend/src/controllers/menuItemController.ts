import type { Request, Response } from "express";
import { ForeignKeyConstraintError } from "sequelize";
import { Category, MenuItem } from "../models";
import { menuItemIdSchema, createMenuItemSchema, updateMenuItemSchema } from "../schemas/menuItemSchema";

export const getAllMenuItems = async (req: Request, res: Response) => {
  let categoryId: number | undefined;
  if (req.query.categoryId !== undefined) {
    const id = menuItemIdSchema.safeParse(req.query.categoryId);
    if (!id.success) return res.status(400).json({ status: "error", message: "Invalid category ID" });
    categoryId = id.data;
  }
  const items = await MenuItem.findAll({ where: categoryId === undefined ? {} : { categoryId }, order: [["id", "ASC"]] });
  return res.status(200).json({ status: "success", data: items });
};

export const getMenuItemById = async (req: Request, res: Response) => {
  const id = menuItemIdSchema.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ status: "error", message: "Invalid menu item ID" });
  const item = await MenuItem.findByPk(id.data);
  if (!item) return res.status(404).json({ status: "error", message: "Menu item not found" });
  return res.status(200).json({ status: "success", data: item });
};

export const createMenuItem = async (req: Request, res: Response) => {
  const validation = createMenuItemSchema.safeParse(req.body);
  if (!validation.success) return res.status(400).json({ status: "error", message: "Invalid menu item data", errors: validation.error.issues });
  if (!await Category.findByPk(validation.data.categoryId)) return res.status(404).json({ status: "error", message: "Category not found" });
  try {
    const item = await MenuItem.create(validation.data);
    return res.status(201).json({ status: "success", message: "Menu item created successfully", data: item });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) return res.status(409).json({ status: "error", message: "The selected category is no longer available" });
    throw error;
  }
};

export const updateMenuItem = async (req: Request, res: Response) => {
  const id = menuItemIdSchema.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ status: "error", message: "Invalid menu item ID" });
  const validation = updateMenuItemSchema.safeParse(req.body);
  if (!validation.success) return res.status(400).json({ status: "error", message: "Invalid menu item data", errors: validation.error.issues });
  const item = await MenuItem.findByPk(id.data);
  if (!item) return res.status(404).json({ status: "error", message: "Menu item not found" });
  if (validation.data.categoryId !== undefined && !await Category.findByPk(validation.data.categoryId)) return res.status(404).json({ status: "error", message: "Category not found" });
  try {
    await item.update(validation.data);
    return res.status(200).json({ status: "success", message: "Menu item updated successfully", data: item });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) return res.status(409).json({ status: "error", message: "The selected category is no longer available" });
    throw error;
  }
};

export const deleteMenuItem = async (req: Request, res: Response) => {
  const id = menuItemIdSchema.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ status: "error", message: "Invalid menu item ID" });
  const item = await MenuItem.findByPk(id.data);
  if (!item) return res.status(404).json({ status: "error", message: "Menu item not found" });
  try {
    // PostgreSQL ON DELETE RESTRICT protects existing order records, including concurrent inserts.
    await item.destroy();
    return res.status(200).json({ status: "success", message: "Menu item deleted successfully" });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) return res.status(409).json({ status: "error", message: "Cannot delete a menu item that is referenced by an order" });
    throw error;
  }
};
