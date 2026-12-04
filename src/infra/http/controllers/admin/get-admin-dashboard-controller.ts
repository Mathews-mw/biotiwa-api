import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type {
	IGetAdminDashboardQuery,
	IGetAdminDashboardResponse,
} from '../../schemas/admin/get-admin-dashboard-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { GetAdminDashboardUseCase } from '@/domains/main/application/modules/admin/use-cases/get-admin-dashboard-use-case';

export async function getAdminDashboardController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { days } = request.query as IGetAdminDashboardQuery;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(GetAdminDashboardUseCase);

	const result = await service.execute({
		actor,
		days,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	const { dashboard, period } = result.value;

	const response: IGetAdminDashboardResponse = {
		period: {
			from: period.from,
			to: period.to,
			days: period.days,
		},
		revenue: {
			values: dashboard.revenue.values,
			paid_payments: dashboard.revenue.paidPayments,
		},
		orders: {
			created: dashboard.orders.created,
		},
		affiliates: {
			active: dashboard.affiliates.active,
			pending: dashboard.affiliates.pending,
		},
		commissions: {
			pending: dashboard.commissions.pending,
			available: dashboard.commissions.available,
			eligible: dashboard.commissions.eligible,
			available_amount: dashboard.commissions.availableAmount,
		},
		recent_orders: dashboard.recentOrders.map((order) => ({
			id: order.id,
			status: order.status,
			customer: order.customer,
			payment_status: order.paymentStatus,
			total_amount: order.totalAmount,
			currency: order.currency,
			created_at: order.createdAt,
		})),
	};

	return reply.status(200).send(response);
}
