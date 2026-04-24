import dotenv from 'dotenv';

dotenv.config();

function required(key: string): string {
  const value = process.env[key];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
}

export const env = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  mongoUri: required('MONGO_URI'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  admin: {
    username: required('ADMIN_USERNAME'),
    firstName: required('ADMIN_FIRSTNAME'),
    lastName: required('ADMIN_LASTNAME'),
    email: required('ADMIN_EMAIL'),
    password: required('ADMIN_PASSWORD'),
  },
};
