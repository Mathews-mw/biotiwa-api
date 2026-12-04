import { container } from 'tsyringe';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { getAuthenticatedSession } from '@/infra/http/helpers/get-authenticated-session';
import { RemoveCartItemUseCase } from '@/domains/main/application/modules/carts/use-cases/remove-cart-item-use-case';

type Params = {
	cartItemId: string;
};

export async function removeCartItemController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { cartItemId } = request.params as Params;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(RemoveCartItemUseCase);

	const result = await service.execute({
		actor,
		userId: session.userId,
		cartItemId,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	return reply.status(204).send();
}
