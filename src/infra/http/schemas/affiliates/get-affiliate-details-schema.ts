import z from 'zod';
import { FastifySchema } from 'fastify/types/schema';

import { affiliateDetailsSchema } from './affiliate-details-schema';
import { getForbiddenErrorSchema, getNotFoundErrorSchema } from '../erros/erros-schemas';

const paramsSchema = z.object({
	affiliateId: z.string(),
});

const responseSchema = affiliateDetailsSchema;

export type IGetAffiliateDetailsParams = z.infer<typeof paramsSchema>;
export type IGetAffiliateDetailsResponse = z.infer<typeof responseSchema>;

export const getAffiliateDetailsResponseSchema: FastifySchema = {
	tags: ['Affiliate'],
	summary: 'Get affiliate details',
	security: [{ cookieAuth: [] }],
	params: paramsSchema,
	response: {
		200: responseSchema,
		403: getForbiddenErrorSchema.startWith('FORBIDDEN_ERROR').include('INSUFFICIENT_PERMISSION_ERROR').getErrorSchema(),
		404: getNotFoundErrorSchema.startWith('RESOURCE_NOT_FOUND_ERROR').include('AFFILIATE_NOT_FOUND').getErrorSchema(),
	},
};
