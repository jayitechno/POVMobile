import * as z from 'zod';

import { translate } from '@/lib/i18n';

export const schema = z.object({
  email: z
    .string({
      required_error: translate('login.validation.username_email_required'),
    })
    .min(1, translate('login.validation.username_email_required')),
  password: z
    .string({
      required_error: translate('login.validation.password_required'),
    })
    .min(8, translate('login.validation.password_min_length')),
});

export type FormType = z.infer<typeof schema>;
