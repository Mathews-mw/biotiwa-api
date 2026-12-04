import { z } from 'zod';

import { currencyCodeSchema } from '@/core/types/currency-code';
import { affiliateCommissionStatusSchema } from '@/domains/main/models/entities/affiliate-commission';

export const affiliateCommissionSchema = z.object({
	id: z.string(),
	affiliate_id: z.string(),
	order_id: z.string(),
	promotion_code: z.string(),
	commission_base_amount: z.coerce.number(),
	commission_rate: z.coerce.number(),
	commission_amount: z.coerce.number(),
	currency: currencyCodeSchema,
	status: affiliateCommissionStatusSchema,
	available_at: z.coerce.date().nullable().optional(),
	paid_at: z.coerce.date().nullable().optional(),
	canceled_at: z.coerce.date().nullable().optional(),
	created_at: z.coerce.date(),
	updated_at: z.coerce.date().nullable().optional(),
});

export type IAffiliateCommissionResponse = z.infer<typeof affiliateCommissionSchema>;
