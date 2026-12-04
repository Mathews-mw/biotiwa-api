import { inject, injectable } from 'tsyringe';

import type { IUserAuth } from '@/core/auth/models/user-auth-model';
import type { IOrderStatus } from '@/domains/main/models/entities/order';
import type { IPaymentStatus } from '@/domains/main/models/entities/payment';
import type { IPaginationParams, IPaginationResponse } from '@/core/interfaces/paginating-interfaces';
import type { IAdminOrderListItem, IAdminOrderQueryRepository } from '../repositories/admin-order-query-repository';

import { Outcome, success } from '@/core/outcome';
import { AuthorizationService } from '../../../authorization/authorization-service';
import { DEPENDENCY_IDENTIFIERS } from '@/shared/di/containers/dependency-identifiers';

interface IRequest extends IPaginationParams {
	actor: IUserAuth;
	search?: string;
	status?: IOrderStatus;
	paymentStatus?: IPaymentStatus;
	createdFrom?: Date;
	createdTo?: Date;
}

type Response = Outcome<never, { pagination: IPaginationResponse; orders: IAdminOrderListItem[] }>;

@injectable()
export class ListAdminOrdersUseCase {
	constructor(
		@inject(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_SERVICE)
		private readonly authorizationService: AuthorizationService,
		@inject(DEPENDENCY_IDENTIFIERS.ADMIN_ORDER_QUERY_REPOSITORY)
		private readonly queryRepository: IAdminOrderQueryRepository
	) {}

	async execute({
		page,
		perPage,
		actor,
		search,
		status,
		paymentStatus,
		createdFrom,
		createdTo,
	}: IRequest): Promise<Response> {
		await this.authorizationService.authorize({
			user: actor,
			entity: 'Order',
			action: 'readAll',
		});

		const result = await this.queryRepository.list({
			search,
			status,
			paymentStatus,
			createdFrom,
			createdTo,
			page,
			perPage,
		});

		return success({ pagination: result.pagination, orders: result.items });
	}
}
