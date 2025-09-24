import { Request, Response } from 'express';
import { Category } from '../model/category.model';
import { Product } from '../model/product.model';
import mongoose from 'mongoose';

export const getHomepage = async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;
    
    // Build aggregation pipeline
    const pipeline: any[] = [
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
      { $match: { 'categoryInfo.isDeleted': false } }
    ];

    // Add category filter if specified
    if (category && category !== 'all') {
      pipeline.push({
        $match: { 'categoryInfo.slug': category }
      });
    }

    // Add search filter if specified
    if (search && search.toString().trim() !== '') {
      const trimmedSearch = search.toString().trim();
      pipeline.push({
        $match: {
          $or: [
            { name: { $regex: trimmedSearch, $options: 'i' } },
            { description: { $regex: trimmedSearch, $options: 'i' } }
          ]
        }
      });
    }

    // Sort by newest first
    pipeline.push({ $sort: { createdAt: -1 } });

    const products = await Product.aggregate(pipeline);
    const categories = await Category.find({ isDeleted: false }).sort({ name: 1 });

    res.render('customer/homepage', {
      title: 'Product Catalog',
      products,
      categories,
      currentCategory: category || 'all',
      searchQuery: search || ''
    });
  } catch (error) {
    console.error('Homepage error:', error);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Error loading products'
    });
  }
};

export const getProductDetail = async (req: Request, res: Response) => {
  try {
    const { slugOrId } = req.params;
    
    // Check if it's a valid ObjectId or slug
    let matchCondition: any;
    if (mongoose.Types.ObjectId.isValid(slugOrId)) {
      matchCondition = { _id: new mongoose.Types.ObjectId(slugOrId), isDeleted: false };
    } else {
      matchCondition = { slug: slugOrId, isDeleted: false };
    }

    const products = await Product.aggregate([
      { $match: matchCondition },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      { $match: { 'categoryInfo.isDeleted': false } }
    ]);

    if (products.length === 0) {
      return res.status(404).render('error', {
        title: 'Product Not Found',
        message: 'The product you are looking for does not exist.'
      });
    }

    const product = products[0];

    res.render('customer/product-detail', {
      title: product.name,
      product
    });
  } catch (error) {
    console.error('Product detail error:', error);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Error loading product details'
    });
  }
};
