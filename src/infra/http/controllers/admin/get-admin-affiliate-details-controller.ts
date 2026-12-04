import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type { IGetAdminAffiliateDetailsParams } from '../../schemas/admin/get-admin-affiliate-details-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { AffiliateDetailsPresenter } from '../../presenters/affiliate/affiliate-details-presenter';
import { AffiliateDashboardPresenter } from '../../presenters/affiliate/affiliate-dashboard-presenter';
import { GetAdminAffiliateDetailsUseCase } from '@/domains/main/application/modules/admin/use-cases/get-admin-affiliate-details-use-case';

export async function getAdminAffiliateDetailsController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { affiliateId } = request.params as IGetAdminAffiliateDetailsParams;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(GetAdminAffiliateDetailsUseCase);

	const result = await service.execute({
		actor,
		affiliateId,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	const { financials, promotion_codes, sales_count } = AffiliateDashboardPresenter.toHTTP({
		affiliate: result.value.affiliate.affiliate,
		dashboard: result.value.dashboard,
	});

	const response = {
		affiliate: AffiliateDetailsPresenter.toHTTP(result.value.affiliate),
		metrics: {
			financials,
			promotion_codes,
			sales_count,
		},
	};

	return reply.status(200).send(response);
}
