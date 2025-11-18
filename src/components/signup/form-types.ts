import * as z from 'zod';

import { translate } from '@/lib/i18n';

export const schema = z
  .object({
    name: z
      .string()
      .superRefine((val, ctx) => {
        const name = val.trim();

        if (!name) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Name cannot be empty',
          });
          return;
        }

        if (name.length < 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Name must be at least 1 character long',
          });
          return;
        }

        if (name.length > 30) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Name must be at most 30 characters long',
          });
          return;
        }

        if (!/^[a-zA-Z\s\-']+$/.test(name)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Name can only contain letters and valid characters',
          });
          return;
        }
      })
      .transform((name) => name.trim()),
    username: z
      .string()
      .superRefine((val, ctx) => {
        const username = val.trim();

        if (!username) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Username cannot be empty',
          });
          return;
        }

        if (username.length < 3) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Username must be at least 3 characters long',
          });
          return;
        }

        if (username.length > 20) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Username must be at most 20 characters long',
          });
          return;
        }

        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              'Username can only contain letters, numbers, and underscores',
          });
          return;
        }
      })
      .transform((username) => username.trim()),
    email: z
      .string()
      .superRefine((val, ctx) => {
        const email = val.toLowerCase().trim();

        if (!email) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Email cannot be empty',
          });
          return;
        }

        if (email.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Email cannot be empty',
          });
          return;
        }

        if (email.length > 100) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Email must be at most 100 characters long',
          });
          return;
        }

        if (!email.includes('@')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Please enter a valid email address',
          });
          return;
        }

        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Please enter a properly formatted email address',
          });
          return;
        }
      })
      .transform((email) => email.toLowerCase().trim()),
    password: z.string().superRefine((val, ctx) => {
      if (!val || val.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Password cannot be empty',
        });
        return;
      }

      if (val.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Password must be at least 8 characters long',
        });
        return;
      }

      if (val.length > 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Password must be at most 20 characters long',
        });
        return;
      }

      const missingRequirements = [];
      if (!/[a-z]/.test(val)) missingRequirements.push('1 lowercase letter');
      if (!/[A-Z]/.test(val)) missingRequirements.push('1 uppercase letter');
      if (!/[0-9]/.test(val)) missingRequirements.push('1 number');
      if (!/[^a-zA-Z0-9]/.test(val))
        missingRequirements.push('1 special character');

      if (missingRequirements.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Password must contain at least ${missingRequirements.join(', ')}`,
        });
      }
    }),
    confirmPassword: z.string().superRefine((val, ctx) => {
      if (!val || val.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Confirm password cannot be empty',
        });
        return z.NEVER;
      }
    }),
    profile_image: z.any().optional(),
    termsAccepted: z.boolean().refine((val) => val === true, {
      message: translate('login.validation.terms_required'),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords don't match",
        path: ['confirmPassword'],
      });
    }
  });

export type FormType = z.infer<typeof schema>;
