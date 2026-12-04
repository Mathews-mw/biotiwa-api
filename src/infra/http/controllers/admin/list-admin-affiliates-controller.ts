import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type {
	IListAdminAffiliatesQuery,
	IListAdminAffiliatesResponse,
} from '../../schemas/admin/list-admin-affiliates-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { PaginationPresenter } from '../../presenters/pagination-presenter';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { ListAdminAffiliatesUseCase } from '@/domains/main/application/modules/admin/use-cases/list-admin-affiliates-use-case';

export async function listAdminAffiliatesController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { page, per_page, search, status, type } = request.query as IListAdminAffiliatesQuery;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(ListAdminAffiliatesUseCase);

	const result = await service.execute({
		actor,
		page,
		perPage: per_page,
		search,
		status,
		type,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	const response: IListAdminAffiliatesResponse = {
		pagination: PaginationPresenter.paginationModeToHTTP(result.value.pagination),
		affiliates: result.value.affiliates.map((affiliate) => ({
			id: affiliate.id,
			user_id: affiliate.userId,
			user_name: affiliate.userName,
			user_email: affiliate.userEmail,
			email: affiliate.userEmail,
			type: affiliate.type,
			status: affiliate.status,
			created_at: affiliate.createdAt,
			updated_at: affiliate.updatedAt,
		})),
	};

	return reply.status(200).send(response);
}
