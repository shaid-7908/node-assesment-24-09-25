import { Router } from 'express';
import { upload } from '../middelware/multer.middleware';
import * as adminController from '../controller/admin.controller';

const adminRouter = Router();

// Dashboard
adminRouter.get('/', adminController.getDashboard);

// Category Routes
adminRouter.get('/categories', adminController.getCategories);
adminRouter.get('/categories/add', adminController.getAddCategory);
adminRouter.post('/categories/add', adminController.postAddCategory);
adminRouter.get('/categories/edit/:id', adminController.getEditCategory);
adminRouter.post('/categories/edit/:id', adminController.postEditCategory);
adminRouter.post('/categories/delete/:id', adminController.deleteCategory);

// Product Routes
adminRouter.get('/products', adminController.getProducts);
adminRouter.get('/products/add', adminController.getAddProduct);
adminRouter.post('/products/add', upload.single('image'), adminController.postAddProduct);
adminRouter.get('/products/edit/:id', adminController.getEditProduct);
adminRouter.post('/products/edit/:id', upload.single('image'), adminController.postEditProduct);
adminRouter.post('/products/delete/:id', adminController.deleteProduct);

export default adminRouter;
