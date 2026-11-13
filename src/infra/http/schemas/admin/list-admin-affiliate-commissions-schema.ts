import z from 'zod';
import { FastifySchema } from 'fastify/types/schema';

import { currencyCodeSchema } from '@/core/types/currency-code';
import { getForbiddenErrorSchema } from '../erros/erros-schemas';
import { paginationQuerySchema, paginationResponseSchema } from '../pagination-schema';
import { affiliateCommissionStatusSchema } from '@/domains/main/models/entities/affiliate-commission';

const querySchema = paginationQuerySchema.extend({
	search: z.string().optional(),
	status: z.optional(affiliateCommissionStatusSchema),
	currency: z.optional(currencyCodeSchema),
	eligible_only: z.coerce.boolean().default(false),
});

const responseSchema = z.object({
	pagination: paginationResponseSchema,
	commissions: z.array(
		z.object({
			id: z.string(),
			affiliate: z.object({
				id: z.string(),
				name: z.string().nullable().optional(),
				email: z.string().nullable().optional(),
			}),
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
			eligible_for_release: z.coerce.boolean(),
		})
	),
});

export type IListAdminAffiliateCommissionsQuery = z.infer<typeof querySchema>;
export type IListAdminAffiliateCommissionsResponse = z.infer<typeof responseSchema>;

export const listAdminAffiliateCommissionsResponseSchema: FastifySchema = {
	tags: ['Admin'],
	summary: 'Listing affiliates commissions for admin',
	security: [{ cookieAuth: [] }],
	querystring: querySchema,
	response: {
		200: responseSchema,
		403: getForbiddenErrorSchema.startWith('FORBIDDEN_ERROR').include('RESOURCE_ACCESS_FORBIDDEN').getErrorSchema(),
	},
};
