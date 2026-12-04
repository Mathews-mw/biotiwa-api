import { container } from 'tsyringe';
import { FastifyReply, FastifyRequest } from 'fastify';

import type { IUpdateAddressParams, IUpdateAddressRequest } from '../../schemas/user/update-address-schema';

import { userAuthSchema } from '@/core/auth/models/user-auth-model';
import { AddressPresenter } from '../../presenters/users/address-presenter';
import { getAuthenticatedSession } from '../../helpers/get-authenticated-session';
import { UpdateAddressUseCase } from '@/domains/main/application/modules/users/use-cases/update-address-use-case';

export async function updateAddressController(request: FastifyRequest, reply: FastifyReply) {
	const session = getAuthenticatedSession(request);

	const { addressId } = request.body as IUpdateAddressParams;

	const {
		market,
		label,
		recipient,
		postal_code,
		address_line_1,
		number,
		address_line_2,
		district,
		city,
		state,
		country,
	} = request.body as IUpdateAddressRequest;

	const actor = userAuthSchema.parse({
		id: session.userId,
		role: session.userRole,
	});

	const service = container.resolve(UpdateAddressUseCase);

	const result = await service.execute({
		actor,
		addressId,
		market,
		label,
		recipient,
		postalCode: postal_code,
		addressLine1: address_line_1,
		number,
		addressLine2: address_line_2,
		district,
		city,
		state,
		country,
	});

	if (result.isFalse()) {
		throw result.value;
	}

	return reply
		.status(200)
		.send({ message: 'Address updated successfully', address: AddressPresenter.toHTTP(result.value.address) });
}
