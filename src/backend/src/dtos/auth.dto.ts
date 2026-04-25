import { z } from 'zod';

const EMPTY_FIELD = 'Please fill out this field';
const EMPTY_LOGIN = 'Please fill in all the fields';

export const registerSchema = z
  .object({
    username: z.string({ required_error: EMPTY_FIELD }).min(1, EMPTY_FIELD),
    firstName: z.string({ required_error: EMPTY_FIELD }).min(1, EMPTY_FIELD),
    lastName: z.string({ required_error: EMPTY_FIELD }).min(1, EMPTY_FIELD),
    email: z
      .string({ required_error: EMPTY_FIELD })
      .min(1, EMPTY_FIELD)
      .email('Please enter a valid email'),
    password: z
      .string({ required_error: EMPTY_FIELD })
      .min(1, EMPTY_FIELD)
      .min(8, 'Password must be between 8 and 15 characters')
      .max(15, 'Password must be between 8 and 15 characters'),
    confirmPassword: z
      .string({ required_error: EMPTY_FIELD })
      .min(1, EMPTY_FIELD),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      }); // superRefine is used to add custom validation that depends on multiple fields, in this case we want to check if password and confirmPassword match
    }
  });

export type RegisterUserDTO = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  username: z.string({ required_error: EMPTY_LOGIN }).min(1, EMPTY_LOGIN),
  password: z.string({ required_error: EMPTY_LOGIN }).min(1, EMPTY_LOGIN),
});

export type LoginDTO = z.infer<typeof loginSchema>;

export interface AuthResponseDTO {
  userId: string;
  email: string;
  token: string;
}
