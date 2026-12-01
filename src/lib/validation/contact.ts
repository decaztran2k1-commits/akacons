import { z } from 'zod';

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Vui lòng nhập họ và tên.').max(120),
  phone: z.string().trim().min(8, 'Vui lòng nhập số điện thoại hợp lệ.').max(30).regex(/^[0-9+().\-\s]+$/, 'Số điện thoại không hợp lệ.'),
  project: z.string().trim().max(200).optional().default(''),
  message: z.string().trim().max(2_000).optional().default(''),
  website: z.string().max(200).optional(),
});
