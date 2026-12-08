import { z } from "zod";
import type { Request, Response } from "express";
import {
  ForeignKeyConstraintError,
  UniqueConstraintError,
} from "sequelize";
import { Category } from "../models";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../schemas/categorySchema";

const categoryIdSchema = z.coerce.number().int().positive();

// GET /api/categories
export const getAllCategories = async (_req: Request, res: Response) => {
  const categories = await Category.findAll({
    order: [["id", "ASC"]],
  });

  return res.status(200).json({
    status: "success",
    data: categories,
  });
};

// GET /api/categories/:id
export const getCategoryById = async (req: Request, res: Response) => {
  const idResult = categoryIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    return res.status(400).json({
      status: "error",
      message: "Invalid category ID",
    });
  }

  const category = await Category.findByPk(idResult.data);

  if (!category) {
    return res.status(404).json({
      status: "error",
      message: "Category not found",
    });
  }

  return res.status(200).json({
    status: "success",
    data: category,
  });
};

// POST /api/categories
export const createCategory = async (req: Request, res: Response) => {
  const validation = createCategorySchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      status: "error",
      message: "Invalid category data",
      errors: validation.error.issues,
    });
  }

  try {
    const category = await Category.create(validation.data);

    return res.status(201).json({
      status: "success",
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({
        status: "error",
        message: "A category with this name already exists",
      });
    }

    throw error;
  }
};

// PATCH /api/categories/:id
export const updateCategory = async (req: Request, res: Response) => {
  const idResult = categoryIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    return res.status(400).json({
      status: "error",
      message: "Invalid category ID",
    });
  }

  const validation = updateCategorySchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      status: "error",
      message: "Invalid category data",
      errors: validation.error.issues,
    });
  }

  const category = await Category.findByPk(idResult.data);

  if (!category) {
    return res.status(404).json({
      status: "error",
      message: "Category not found",
    });
  }

  try {
    await category.update(validation.data);

    return res.status(200).json({
      status: "success",
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({
        status: "error",
        message: "A category with this name already exists",
      });
    }

    throw error;
  }
};

// DELETE /api/categories/:id
export const deleteCategory = async (req: Request, res: Response) => {
  const idResult = categoryIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    return res.status(400).json({
      status: "error",
      message: "Invalid category ID",
    });
  }

  const category = await Category.findByPk(idResult.data);

  if (!category) {
    return res.status(404).json({
      status: "error",
      message: "Category not found",
    });
  }

  try {
    await category.destroy();

    return res.status(200).json({
      status: "success",
      message: "Category deleted successfully",
    });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) {
      return res.status(409).json({
        status: "error",
        message: "Cannot delete a category that contains menu items",
      });
    }

    throw error;
  }
};
