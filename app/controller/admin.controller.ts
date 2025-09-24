import { Request, Response } from 'express';
import { Category } from '../model/category.model';
import { Product } from '../model/product.model';
import { categoryCreateSchema, categoryUpdateSchema } from '../validation/category.validation';
import { productCreateSchema, productUpdateSchema } from '../validation/product.validation';
import { deleteUploadedFile } from '../middelware/multer.middleware';
import slugify from 'slugify';
import mongoose from 'mongoose';

// Dashboard
export const getDashboard = async (req: Request, res: Response) => {
  try {
    const totalProducts = await Product.countDocuments({ isDeleted: false });
    const totalCategories = await Category.countDocuments({ isDeleted: false });
    
    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      totalProducts,
      totalCategories,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    req.flash('error', 'Error loading dashboard');
    res.redirect('/admin');
  }
};

// Category Management
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Category.find({ isDeleted: false }).sort({ createdAt: -1 });
    
    res.render('admin/categories', {
      title: 'Category Management',
      categories,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Get categories error:', error);
    req.flash('error', 'Error loading categories');
    res.redirect('/admin');
  }
};

export const getAddCategory = (req: Request, res: Response) => {
  res.render('admin/add-category', {
    title: 'Add Category',
    messages: req.flash()
  });
};

export const postAddCategory = async (req: Request, res: Response) => {
  try {
    const { error, value } = categoryCreateSchema.validate(req.body);
    
    if (error) {
      req.flash('error', error.details[0].message);
      return res.redirect('/admin/categories/add');
    }

    const { name } = value;
    const slug = slugify(name, { lower: true, strict: true });

    // Check if category already exists
    const existingCategory = await Category.findOne({ 
      $or: [{ name }, { slug }],
      isDeleted: false 
    });

    if (existingCategory) {
      req.flash('error', 'Category already exists');
      return res.redirect('/admin/categories/add');
    }

    await Category.create({ name, slug });
    req.flash('success', 'Category added successfully');
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Add category error:', error);
    req.flash('error', 'Error adding category');
    res.redirect('/admin/categories/add');
  }
};

export const getEditCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await Category.findOne({ _id: id, isDeleted: false });

    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/admin/categories');
    }

    res.render('admin/edit-category', {
      title: 'Edit Category',
      category,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Get edit category error:', error);
    req.flash('error', 'Error loading category');
    res.redirect('/admin/categories');
  }
};

export const postEditCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error, value } = categoryUpdateSchema.validate(req.body);
    
    if (error) {
      req.flash('error', error.details[0].message);
      return res.redirect(`/admin/categories/edit/${id}`);
    }

    const { name } = value;
    const slug = slugify(name, { lower: true, strict: true });

    // Check if another category with same name/slug exists
    const existingCategory = await Category.findOne({ 
      $or: [{ name }, { slug }],
      isDeleted: false,
      _id: { $ne: id }
    });

    if (existingCategory) {
      req.flash('error', 'Category name already exists');
      return res.redirect(`/admin/categories/edit/${id}`);
    }

    const category = await Category.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { name, slug },
      { new: true }
    );

    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/admin/categories');
    }

    req.flash('success', 'Category updated successfully');
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Edit category error:', error);
    req.flash('error', 'Error updating category');
    res.redirect('/admin/categories');
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Check if category has products
    const productsCount = await Product.countDocuments({ category: id, isDeleted: false });
    
    if (productsCount > 0) {
      req.flash('error', 'Cannot delete category with existing products');
      return res.redirect('/admin/categories');
    }

    const category = await Category.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/admin/categories');
    }

    req.flash('success', 'Category deleted successfully');
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Delete category error:', error);
    req.flash('error', 'Error deleting category');
    res.redirect('/admin/categories');
  }
};

// Product Management
export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.aggregate([
      { $match: { isDeleted: false } },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      { $match: { 'categoryInfo.isDeleted': false } },
      { $sort: { createdAt: -1 } }
    ]);

    res.render('admin/products', {
      title: 'Product Management',
      products,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Get products error:', error);
    req.flash('error', 'Error loading products');
    res.redirect('/admin');
  }
};

export const getAddProduct = async (req: Request, res: Response) => {
  try {
    const categories = await Category.find({ isDeleted: false }).sort({ name: 1 });
    
    res.render('admin/add-product', {
      title: 'Add Product',
      categories,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Get add product error:', error);
    req.flash('error', 'Error loading form');
    res.redirect('/admin/products');
  }
};

export const postAddProduct = async (req: Request, res: Response) => {
  try {
    const { error, value } = productCreateSchema.validate(req.body);
    
    if (error) {
      req.flash('error', error.details[0].message);
      return res.redirect('/admin/products/add');
    }

    if (!req.file) {
      req.flash('error', 'Product image is required');
      return res.redirect('/admin/products/add');
    }

    const { name, category, description } = value;
    const slug = slugify(name, { lower: true, strict: true });
    const image = req.file.filename;

    // Check if product already exists
    const existingProduct = await Product.findOne({ 
      $or: [{ name }, { slug }],
      isDeleted: false 
    });

    if (existingProduct) {
      // Delete uploaded file if product exists
      deleteUploadedFile(image);
      req.flash('error', 'Product already exists');
      return res.redirect('/admin/products/add');
    }

    // Verify category exists
    const categoryExists = await Category.findOne({ _id: category, isDeleted: false });
    if (!categoryExists) {
      deleteUploadedFile(image);
      req.flash('error', 'Invalid category selected');
      return res.redirect('/admin/products/add');
    }

    await Product.create({ name, slug, category, description, image });
    req.flash('success', 'Product added successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Add product error:', error);
    if (req.file) {
      deleteUploadedFile(req.file.filename);
    }
    req.flash('error', 'Error adding product');
    res.redirect('/admin/products/add');
  }
};

export const getEditProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({ _id: id, isDeleted: false });
    const categories = await Category.find({ isDeleted: false }).sort({ name: 1 });

    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/admin/products');
    }

    res.render('admin/edit-product', {
      title: 'Edit Product',
      product,
      categories,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Get edit product error:', error);
    req.flash('error', 'Error loading product');
    res.redirect('/admin/products');
  }
};

export const postEditProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error, value } = productUpdateSchema.validate(req.body);
    
    if (error) {
      req.flash('error', error.details[0].message);
      return res.redirect(`/admin/products/edit/${id}`);
    }

    const { name, category, description } = value;
    const slug = slugify(name, { lower: true, strict: true });

    // Check if another product with same name/slug exists
    const existingProduct = await Product.findOne({ 
      $or: [{ name }, { slug }],
      isDeleted: false,
      _id: { $ne: id }
    });

    if (existingProduct) {
      if (req.file) {
        deleteUploadedFile(req.file.filename);
      }
      req.flash('error', 'Product name already exists');
      return res.redirect(`/admin/products/edit/${id}`);
    }

    // Verify category exists
    const categoryExists = await Category.findOne({ _id: category, isDeleted: false });
    if (!categoryExists) {
      if (req.file) {
        deleteUploadedFile(req.file.filename);
      }
      req.flash('error', 'Invalid category selected');
      return res.redirect(`/admin/products/edit/${id}`);
    }

    const currentProduct = await Product.findOne({ _id: id, isDeleted: false });
    if (!currentProduct) {
      if (req.file) {
        deleteUploadedFile(req.file.filename);
      }
      req.flash('error', 'Product not found');
      return res.redirect('/admin/products');
    }

    const updateData: any = { name, slug, category, description };

    // Handle image update
    if (req.file) {
      // Delete old image
      deleteUploadedFile(currentProduct.image);
      updateData.image = req.file.filename;
    }

    await Product.findOneAndUpdate({ _id: id, isDeleted: false }, updateData, { new: true });

    req.flash('success', 'Product updated successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Edit product error:', error);
    if (req.file) {
      deleteUploadedFile(req.file.filename);
    }
    req.flash('error', 'Error updating product');
    res.redirect('/admin/products');
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/admin/products');
    }

    // Delete image file
    deleteUploadedFile(product.image);

    req.flash('success', 'Product deleted successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Delete product error:', error);
    req.flash('error', 'Error deleting product');
    res.redirect('/admin/products');
  }
};
