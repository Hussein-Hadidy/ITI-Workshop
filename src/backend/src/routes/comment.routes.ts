import { Router } from 'express';
import { commentController } from '../controllers/commentController';

const router = Router();

router.post('/comments', commentController.add);

export default router;
