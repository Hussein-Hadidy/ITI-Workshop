import { Router } from 'express';
import { userController } from '../controllers/userController';

const router = Router();

router.get('/users', userController.list);
router.get('/users/availability', userController.availability);

export default router;
