import z from 'zod';
import { FastifySchema } from 'fastify/types/schema';

import { currencyCodeSchema } from '@/core/types/currency-code';
import { getForbiddenErrorSchema } from '../erros/erros-schemas';
import { orderStatusSchema } from '@/domains/main/models/entities/order';
import { paymentStatusSchema } from '@/domains/main/models/entities/payment';

const querySchema = z.object({
	days: z.coerce.number().int().min(1).max(365).default(30),
});

const responseSchema = z.object({
	period: z.object({
		from: z.coerce.date(),
		to: z.coerce.date(),
		days: z.coerce.number(),
	}),
	revenue: z.object({
		values: z.array(
			z.object({
				currency: currencyCodeSchema,
				amount: z.coerce.number(),
			})
		),
		paid_payments: z.coerce.number(),
	}),
	orders: z.object({
		created: z.coerce.number(),
	}),
	affiliates: z.object({
		active: z.coerce.number(),
		pending: z.coerce.number(),
	}),
	commissions: z.object({
		pending: z.coerce.number(),
		available: z.coerce.number(),
		eligible: z.coerce.number(),
		available_amount: z.array(
			z.object({
				currency: currencyCodeSchema,
				amount: z.coerce.number(),
			})
		),
	}),
	recent_orders: z.array(
		z.object({
			id: z.string(),
			status: orderStatusSchema,
			customer: z.object({
				name: z.string().nullable().optional(),
				email: z.string(),
			}),
			payment_status: paymentStatusSchema.nullable().optional(),
			total_amount: z.coerce.number(),
			currency: currencyCodeSchema,
			created_at: z.coerce.date(),
		})
	),
});

export type IGetAdminDashboardQuery = z.infer<typeof querySchema>;
export type IGetAdminDashboardResponse = z.infer<typeof responseSchema>;

export const getAdminDashboardResponseSchema: FastifySchema = {
	tags: ['Admin'],
	summary: 'Get dashboard for admin',
	security: [{ cookieAuth: [] }],
	querystring: querySchema,
	response: {
		200: responseSchema,
		403: getForbiddenErrorSchema.startWith('FORBIDDEN_ERROR').include('RESOURCE_ACCESS_FORBIDDEN').getErrorSchema(),
	},
};
