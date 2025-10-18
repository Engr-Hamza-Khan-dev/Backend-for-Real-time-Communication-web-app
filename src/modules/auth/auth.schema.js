import { z } from 'zod';

// Registration schema
import { z } from 'zod';

export const registerUserValidation = z.object({
  fullName: z.string().min(1, 'Full name is required').trim(),

  email: z.string().email('Invalid email address').trim().toLowerCase(),

  password: z.string().min(6, 'Password must be at least 6 characters'),

  phone: z.string().trim().optional(),

  profileUrl: z
    .string()
    .url('Invalid image URL')
    .trim()
    .optional(),

  bio: z
    .string()
    .max(250, 'Bio must not exceed 250 characters')
    .trim()
    .optional(),
});


export const registerInviteUserValidation = z.object({
  fullName: z.string().min(1, 'Full name is required').trim(),
  email: z.string().email('Invalid email address').trim().toLowerCase(),

  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Login schema
export const loginUserValidation = z.object({
  email: z.string().email('Invalid Email').trim(),

  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Update Schema (Partial + Validations)
export const updateUserValidation = z
  .object({
    fullName: z.string().min(3, 'Full name must be at least 3 characters').optional(),
    email: z.string().email('Invalid email address').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
    phone: z
      .string()
      .regex(/^\+?[0-9]{7,15}$/, 'Invalid phone number')
      .optional(),
    role: z
      .enum(['super_admin', 'staff_admin', 'staff', 'kiosk_user'], {
        errorMap: () => ({ message: 'Invalid role provided' }),
      })
      .optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

//for register staff
export const registerStaffSchema = z.object({
  email: z.string().email('Invalid email format'),
  fullName: z.string().min(3, 'Full name must be at least 3 characters long'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long')
    .max(50, 'Password too long'),
  phone: z.string().regex(/^\+?\d{10,15}$/, 'Invalid phone number format'), // allows +92 or similar
});
