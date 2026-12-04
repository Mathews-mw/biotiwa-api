import { inject, injectable } from 'tsyringe';

import type { IUserAuth } from '@/core/auth/models/user-auth-model';
import type { IAddressRepository } from '../repositories/address-repository';
import type { AuthorizationService } from '../../../authorization/authorization-service';

import { failure, Outcome, success } from '@/core/outcome';
import { ResourceNotFoundError } from '@/core/errors/resource-not-found-error';
import { DEPENDENCY_IDENTIFIERS } from '@/shared/di/containers/dependency-identifiers';

interface IRequest {
	actor: IUserAuth;
	addressId: string;
}

type Response = Outcome<ResourceNotFoundError, null>;

@injectable()
export class DeleteAddressUseCase {
	constructor(
		@inject(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_SERVICE)
		private authorizationService: AuthorizationService,
		@inject(DEPENDENCY_IDENTIFIERS.ADDRESSES_REPOSITORY)
		private addressesRepository: IAddressRepository
	) {}

	async execute({ actor, addressId }: IRequest): Promise<Response> {
		const address = await this.addressesRepository.findById(addressId);

		if (!address) {
			return failure(new ResourceNotFoundError('Address not found', 'ADDRESS_NOT_FOUND'));
		}

		await this.authorizationService.authorize({
			user: actor,
			entity: 'Address',
			action: 'delete',
			resourceId: addressId,
		});

		await this.addressesRepository.delete(address);

		return success(null);
	}
}
