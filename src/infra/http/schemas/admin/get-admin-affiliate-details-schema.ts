import z from 'zod';
import { FastifySchema } from 'fastify/types/schema';

import { userSchema } from '../user/user-schema';
import { currencyCodeSchema } from '@/core/types/currency-code';
import { affiliateSchema } from '../affiliates/affiliate-schema';
import { getForbiddenErrorSchema, getNotFoundErrorSchema } from '../erros/erros-schemas';

const paramsSchema = z.object({
	affiliateId: z.string(),
});

const responseSchema = z.object({
	affiliate: affiliateSchema.extend({
		user: userSchema,
	}),
	metrics: z.object({
		sales_count: z.coerce.number(),
		financials: z.array(
			z.object({
				currency: currencyCodeSchema,
				sales_count: z.coerce.number(),
				sales_amount: z.coerce.number(),
				commission_amount: z.coerce.number(),
				pending_amount: z.coerce.number(),
				available_amount: z.coerce.number(),
				paid_amount: z.coerce.number(),
			})
		),
		promotion_codes: z.object({
			total: z.coerce.number(),
			active: z.coerce.number(),
		}),
	}),
});

export type IGetAdminAffiliateDetailsParams = z.infer<typeof paramsSchema>;
export type IGetAdminAffiliateDetailsResponse = z.infer<typeof responseSchema>;

export const getAdminAffiliateDetailsResponseSchema: FastifySchema = {
	tags: ['Admin'],
	summary: 'Get affiliate details',
	security: [{ cookieAuth: [] }],
	params: paramsSchema,
	response: {
		200: responseSchema,
		403: getForbiddenErrorSchema.startWith('FORBIDDEN_ERROR').include('INSUFFICIENT_PERMISSION_ERROR').getErrorSchema(),
		404: getNotFoundErrorSchema.startWith('RESOURCE_NOT_FOUND_ERROR').include('AFFILIATE_NOT_FOUND').getErrorSchema(),
	},
};
