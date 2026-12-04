import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type { IDeleteAddressParams } from '../../schemas/user/delete-address-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { DeleteAddressUseCase } from '@/domains/main/application/modules/users/use-cases/delete-address-use-case';

export async function deleteAddressController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { addressId } = request.params as IDeleteAddressParams;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(DeleteAddressUseCase);

	const result = await service.execute({
		actor,
		addressId,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	return reply.status(204).send();
}
