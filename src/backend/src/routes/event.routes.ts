import { Router } from 'express';
import { eventController } from '../controllers/eventController';

const router = Router();

router.post('/events', eventController.create);

export default router;
