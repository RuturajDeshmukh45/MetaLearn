import { Router } from 'express';
import * as CategoryController from '../controllers/CategoryController';

const router = Router();

router.get('/', CategoryController.getCategories);
router.get('/:id', CategoryController.getCategoryById);

export default router;
