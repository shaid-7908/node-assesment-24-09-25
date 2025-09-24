import { Router } from 'express';
import * as customerController from '../controller/customer.controller';

const customerRouter = Router();

// Homepage with product listing
customerRouter.get('/', customerController.getHomepage);

// Product detail page (supports both slug and id)
customerRouter.get('/product/:slugOrId', customerController.getProductDetail);

export default customerRouter;
