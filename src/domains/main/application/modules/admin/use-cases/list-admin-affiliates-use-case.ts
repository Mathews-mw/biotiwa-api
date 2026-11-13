import { inject, injectable } from 'tsyringe';

import type { IUserAuth } from '@/core/auth/models/user-auth-model';
import type { IAffiliateStatus, IAffiliateType } from '@/domains/main/models/entities/affiliate';
import type { IPaginationParams, IPaginationResponse } from '@/core/interfaces/paginating-interfaces';
import type {
	IAdminAffiliateListItem,
	IAdminAffiliateQueryRepository,
} from '../repositories/admin-affiliate-query-repository';

import { success, type Outcome } from '@/core/outcome';
import { DEPENDENCY_IDENTIFIERS } from '@/shared/di/containers/dependency-identifiers';
import { AuthorizationService } from '@/domains/main/application/authorization/authorization-service';

interface IRequest extends IPaginationParams {
	actor: IUserAuth;
	search?: string;
	status?: IAffiliateStatus;
	type?: IAffiliateType;
}

type Response = Outcome<never, { pagination: IPaginationResponse; affiliates: IAdminAffiliateListItem[] }>;

@injectable()
export class ListAdminAffiliatesUseCase {
	constructor(
		@inject(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_SERVICE)
		private readonly authorizationService: AuthorizationService,
		@inject(DEPENDENCY_IDENTIFIERS.ADMIN_AFFILIATE_QUERY_REPOSITORY)
		private readonly adminAffiliateQueryRepository: IAdminAffiliateQueryRepository
	) {}

	async execute({ actor, page, perPage, search, status, type }: IRequest): Promise<Response> {
		await this.authorizationService.authorize({
			user: actor,
			entity: 'Affiliate',
			action: 'readAll',
		});

		const result = await this.adminAffiliateQueryRepository.list({
			page,
			perPage,
			search,
			status,
			type,
		});

		return success({ pagination: result.pagination, affiliates: result.items });
	}
}
