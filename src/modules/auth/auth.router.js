import express from 'express';
import { authenticateToken } from '../../middlewares/auth.js';
import { validateRequest } from '../../middlewares/validation.js';
import {
  login,
  loginStaff,
  register,
  registerInviteUser,
  registerStaff,
  updateUser,
} from './auth.controller.js';
import {
  loginUserValidation,
  registerInviteUserValidation,
  registerStaffSchema,
  registerUserValidation,
  updateUserValidation,
} from './auth.schema.js';

const router = express.Router();

// Auth routes
router.post('/login', validateRequest(loginUserValidation), login);




router.post('/register', validateRequest(registerUserValidation), register);
router.patch('/update', authenticateToken, validateRequest(updateUserValidation), updateUser);


router.post('/staff/login', validateRequest(loginUserValidation), loginStaff); //1
router.post('/staff/register', validateRequest(registerStaffSchema), registerStaff);
router.post(
  '/register/invite',
  validateRequest(registerInviteUserValidation),
  registerInviteUser
); //2
export default router;
