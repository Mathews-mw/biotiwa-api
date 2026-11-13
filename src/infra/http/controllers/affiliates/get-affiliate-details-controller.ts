import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type { IGetAffiliateDetailsParams } from '../../schemas/affiliates/get-affiliate-details-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { AffiliateDetailsPresenter } from '../../presenters/affiliate/affiliate-details-presenter';
import { GetAffiliateDetailsUseCase } from '@/domains/main/application/modules/affiliates/use-cases/get-affiliate-details-use-case';

export async function getAffiliateDetailsController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { affiliateId } = request.params as IGetAffiliateDetailsParams;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(GetAffiliateDetailsUseCase);

	const result = await service.execute({
		actor,
		affiliateId,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	return reply.status(200).send(AffiliateDetailsPresenter.toHTTP(result.value.affiliate));
}
