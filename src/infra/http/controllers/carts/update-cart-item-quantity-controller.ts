import { container } from 'tsyringe';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { getAuthenticatedSession } from '@/infra/http/helpers/get-authenticated-session';
import { UpdateCartItemQuantityUseCase } from '@/domains/main/application/modules/carts/use-cases/update-cart-item-quantity-use-case';

type Params = {
	cartItemId: string;
};

type Body = {
	quantity: number;
};

export async function updateCartItemQuantityController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { cartItemId } = request.params as Params;
	const { quantity } = request.body as Body;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(UpdateCartItemQuantityUseCase);

	const result = await service.execute({
		actor,
		userId: session.userId,
		cartItemId,
		quantity,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	return reply.status(200).send({ message: 'Cart item quantity successfully updated' });
}
