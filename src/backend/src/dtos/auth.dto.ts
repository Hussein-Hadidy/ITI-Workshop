import { z } from 'zod';

const EMPTY_FIELD = 'Please fill out this field';
const EMPTY_LOGIN = 'Please fill in all the fields';
const NAME_REGEX = /^[A-Za-z0-9 ]+$/;
const NAME_ERROR = 'Special characters are not allowed';

export const registerSchema = z
  .object({
    username: z
      .string({ required_error: EMPTY_FIELD })
      .trim()
      .min(1, EMPTY_FIELD)
      .regex(NAME_REGEX, NAME_ERROR),
    firstName: z
      .string({ required_error: EMPTY_FIELD })
      .trim()
      .min(1, EMPTY_FIELD)
      .regex(NAME_REGEX, NAME_ERROR),
    lastName: z
      .string({ required_error: EMPTY_FIELD })
      .trim()
      .min(1, EMPTY_FIELD)
      .regex(NAME_REGEX, NAME_ERROR),
    email: z
      .string({ required_error: EMPTY_FIELD })
      .trim()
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
        message:
          'Passwords do not match Please ensure both password fields are identical',
      });
    }
  });

export type RegisterUserDTO = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  username: z
    .string({ required_error: EMPTY_LOGIN })
    .trim()
    .min(1, EMPTY_LOGIN),
  password: z
    .string({ required_error: EMPTY_LOGIN })
    .min(1, EMPTY_LOGIN),
});

export type LoginDTO = z.infer<typeof loginSchema>;

export interface AuthResponseDTO {
  userId: string;
  email: string;
  token: string;
}

export interface UserWithAvailabilityDTO {
  userId: string;
  username: string;
  email: string;
  isAvailable: boolean;
}
