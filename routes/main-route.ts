import express from 'express';

const router = express.Router();

import { AdminController } from "src/admin/adminController"

router.get('/admin/request',AdminController.access);
router.get('/product/request',AdminController.access);

export default router;
