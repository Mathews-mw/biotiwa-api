import z from 'zod';
import { FastifySchema } from 'fastify/types/schema';

import { currencyCodeSchema } from '@/core/types/currency-code';
import { getForbiddenErrorSchema } from '../erros/erros-schemas';
import { orderStatusSchema } from '@/domains/main/models/entities/order';
import { paymentStatusSchema } from '@/domains/main/models/entities/payment';
import { paginationQuerySchema, paginationResponseSchema } from '../pagination-schema';

const querySchema = paginationQuerySchema.extend({
	search: z.string().optional().describe('Search term for filtering orders by ID or customer email'),
	status: orderStatusSchema.optional(),
	payment_status: paymentStatusSchema.optional(),
	created_from: z.coerce.date().optional(),
	created_to: z.coerce.date().optional(),
});

const responseSchema = z.object({
	pagination: paginationResponseSchema,
	orders: z.array(
		z.object({
			id: z.string(),
			status: orderStatusSchema,
			customer: z
				.object({
					id: z.string(),
					name: z.string().nullable().optional(),
					email: z.string(),
				})
				.nullable()
				.optional(),
			payment_status: paymentStatusSchema.nullable().optional(),
			total_amount: z.coerce.number(),
			currency: currencyCodeSchema,
			created_at: z.coerce.date(),
			updated_at: z.coerce.date().nullable().optional(),
		})
	),
});

export type IListAdminOrdersQuery = z.infer<typeof querySchema>;
export type IListAdminOrdersResponse = z.infer<typeof responseSchema>;

export const listAdminOrdersResponseSchema: FastifySchema = {
	tags: ['Admin'],
	summary: 'Listing orders for admin',
	security: [{ cookieAuth: [] }],
	querystring: querySchema,
	response: {
		200: responseSchema,
		403: getForbiddenErrorSchema.startWith('FORBIDDEN_ERROR').include('RESOURCE_ACCESS_FORBIDDEN').getErrorSchema(),
	},
};
