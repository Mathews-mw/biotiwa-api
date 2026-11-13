import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type { IListAdminOrdersQuery, IListAdminOrdersResponse } from '../../schemas/admin/list-admin-orders-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { PaginationPresenter } from '../../presenters/pagination-presenter';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { ListAdminOrdersUseCase } from '@/domains/main/application/modules/admin/use-cases/list-admin-orders-use-case';

export async function listAdminOrdersController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { page, per_page, search, status, payment_status, created_from, created_to } =
		request.query as IListAdminOrdersQuery;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(ListAdminOrdersUseCase);

	const result = await service.execute({
		actor,
		page,
		perPage: per_page,
		search,
		status,
		paymentStatus: payment_status,
		createdFrom: created_from,
		createdTo: created_to,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	const response: IListAdminOrdersResponse = {
		pagination: PaginationPresenter.paginationModeToHTTP(result.value.pagination),
		orders: result.value.orders.map((order) => ({
			id: order.id,
			status: order.status,
			customer: order.customer
				? {
						id: order.customer.id,
						name: order.customer.name,
						email: order.customer.email,
					}
				: null,
			payment_status: order.paymentStatus,
			total_amount: order.totalAmount,
			currency: order.currency,
			created_at: order.createdAt,
			updated_at: order.updatedAt,
		})),
	};

	return reply.status(200).send(response);
}
