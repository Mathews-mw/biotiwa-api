import type { IAffiliateDetailsResponseSchema } from '../../schemas/affiliates/affiliate-details-schema';

import { UserPresenter } from '../users/user-presenter';
import { AffiliateDetails } from '@/domains/main/models/value-objects/affiliate-details';

export class AffiliateDetailsPresenter {
	static toHTTP(data: AffiliateDetails): IAffiliateDetailsResponseSchema {
		return {
			id: data.affiliate.id.toString(),
			user_id: data.affiliate.userId.toString(),
			type: data.affiliate.type,
			status: data.affiliate.status,
			created_at: data.affiliate.createdAt,
			updated_at: data.affiliate.updatedAt,
			user: UserPresenter.toHTTP(data.user),
		};
	}
}
