import { inject, injectable } from 'tsyringe';

import type { IUserAuth } from '@/core/auth/models/user-auth-model';
import type { IAffiliateRepository } from '../repositories/affiliate-repository';

import { failure, Outcome, success } from '@/core/outcome';
import { ResourceNotFoundError } from '@/core/errors/resource-not-found-error';
import { AuthorizationService } from '../../../authorization/authorization-service';
import { DEPENDENCY_IDENTIFIERS } from '@/shared/di/containers/dependency-identifiers';
import { AffiliateDetails } from '@/domains/main/models/value-objects/affiliate-details';

interface IRequest {
	actor: IUserAuth;
	affiliateId: string;
}

type IResponse = Outcome<ResourceNotFoundError, { affiliate: AffiliateDetails }>;

@injectable()
export class GetAffiliateDetailsUseCase {
	constructor(
		@inject(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_SERVICE)
		private authorizationService: AuthorizationService,
		@inject(DEPENDENCY_IDENTIFIERS.AFFILIATES_REPOSITORY)
		private readonly affiliateRepository: IAffiliateRepository
	) {}

	async execute({ actor, affiliateId }: IRequest): Promise<IResponse> {
		const affiliate = await this.affiliateRepository.getAffiliateDetails(affiliateId);

		if (!affiliate) {
			return failure(new ResourceNotFoundError('Affiliate not found', 'AFFILIATE_NOT_FOUND'));
		}

		await this.authorizationService.authorize({
			user: actor,
			entity: 'Affiliate',
			action: 'read',
			resourceId: affiliateId,
		});

		return success({
			affiliate,
		});
	}
}
