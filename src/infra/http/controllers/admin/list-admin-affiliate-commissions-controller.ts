import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type {
	IListAdminAffiliateCommissionsQuery,
	IListAdminAffiliateCommissionsResponse,
} from '../../schemas/admin/list-admin-affiliate-commissions-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { PaginationPresenter } from '../../presenters/pagination-presenter';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { ListAdminAffiliateCommissionsUseCase } from '@/domains/main/application/modules/admin/use-cases/list-admin-affiliate-commissions-use-case';

export async function listAdminAffiliateCommissionsController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { page, per_page, search, status, currency, eligible_only } =
		request.query as IListAdminAffiliateCommissionsQuery;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(ListAdminAffiliateCommissionsUseCase);

	const result = await service.execute({
		actor,
		page,
		perPage: per_page,
		search,
		status,
		currency,
		eligibleOnly: eligible_only,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	const response: IListAdminAffiliateCommissionsResponse = {
		pagination: PaginationPresenter.paginationModeToHTTP(result.value.pagination),
		commissions: result.value.items.map((commission) => ({
			id: commission.id,
			affiliate: {
				id: commission.affiliateId,
				name: commission.affiliateName,
				email: commission.affiliateEmail,
			},
			order_id: commission.orderId,
			promotion_code: commission.promotionCode,
			commission_base_amount: commission.commissionBaseAmount,
			commission_rate: commission.commissionRate,
			commission_amount: commission.commissionAmount,
			currency: commission.currency,
			status: commission.status,
			eligible_for_release: commission.eligibleForRelease,
			available_at: commission.availableAt,
			paid_at: commission.paidAt,
			canceled_at: commission.canceledAt,
			created_at: commission.createdAt,
		})),
	};

	return reply.status(200).send(response);
}
