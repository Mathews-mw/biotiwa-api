import z from 'zod';
import { FastifySchema } from 'fastify/types/schema';

import { getForbiddenErrorSchema } from '../erros/erros-schemas';
import { paginationQuerySchema, paginationResponseSchema } from '../pagination-schema';
import { affiliateStatusSchema, affiliateTypeSchema } from '@/domains/main/models/entities/affiliate';

const querySchema = paginationQuerySchema.extend({
	search: z.string().optional(),
	status: z.optional(affiliateStatusSchema),
	type: z.optional(affiliateTypeSchema),
});

const responseSchema = z.object({
	pagination: paginationResponseSchema,
	affiliates: z.array(
		z.object({
			id: z.string(),
			user_id: z.string(),
			user_name: z.string().nullable().optional(),
			user_email: z.string(),
			type: affiliateTypeSchema,
			status: affiliateStatusSchema,
			created_at: z.coerce.date(),
			updated_at: z.coerce.date().nullable().optional(),
		})
	),
});

export type IListAdminAffiliatesQuery = z.infer<typeof querySchema>;
export type IListAdminAffiliatesResponse = z.infer<typeof responseSchema>;

export const listAdminAffiliatesResponseSchema: FastifySchema = {
	tags: ['Admin'],
	summary: 'Listing affiliates for admin',
	security: [{ cookieAuth: [] }],
	querystring: querySchema,
	response: {
		200: responseSchema,
		403: getForbiddenErrorSchema.startWith('FORBIDDEN_ERROR').include('RESOURCE_ACCESS_FORBIDDEN').getErrorSchema(),
	},
};
