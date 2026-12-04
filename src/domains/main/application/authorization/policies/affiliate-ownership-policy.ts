import { inject, injectable } from 'tsyringe';

import type { IAuthorizationPolicy } from '@/core/auth/policies/authorization-policy';
import type { IAuthorizationContext } from '@/core/auth/policies/authorization-context';
import type { IAffiliateAuthorizationRepository } from '../repositories/affiliate-authorization-repository';

import { ForbiddenError } from '@/core/errors/forbidden-error';
import { DEPENDENCY_IDENTIFIERS } from '@/shared/di/containers/dependency-identifiers';

@injectable()
export class AffiliateOwnershipPolicy implements IAuthorizationPolicy {
	constructor(
		@inject(DEPENDENCY_IDENTIFIERS.AFFILIATE_AUTHORIZATION_REPOSITORY)
		private readonly affiliateAuthorizationRepository: IAffiliateAuthorizationRepository
	) {}

	supports(context: IAuthorizationContext) {
		return context.user.role === 'CUSTOMER' && context.entity === 'Affiliate' && context.action === 'read';
	}

	async authorize(context: IAuthorizationContext) {
		if (!context.resourceId) {
			throw new Error('AffiliateOwnershipPolicy requires resourceId.');
		}

		const belongsToUser = await this.affiliateAuthorizationRepository.belongsToUser({
			affiliateId: context.resourceId,
			userId: context.user.id,
		});

		if (!belongsToUser) {
			throw new ForbiddenError('You cannot access this resource', 'RESOURCE_ACCESS_FORBIDDEN');
		}
	}
}
