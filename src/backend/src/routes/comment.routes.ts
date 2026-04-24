import { Router } from 'express';
import { commentController } from '../controllers/commentController';

const router = Router();

router.post('/comments', commentController.add);
router.get('/comments', commentController.list);

export default router;
