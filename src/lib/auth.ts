import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { nextCookies } from 'better-auth/next-js';
import { getMongoDb } from './db';
import { sendVerificationEmail } from './email';

const baseURL = process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:3000';

export const auth = betterAuth({
  database: mongodbAdapter(getMongoDb()),
  secret: process.env.BETTER_AUTH_SECRET?.trim(),
  baseURL,
  trustedOrigins: [baseURL],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail({
        email: user.email,
        name: user.name,
        url,
      });
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() || '',
    },
  },
  plugins: [nextCookies()],
});
