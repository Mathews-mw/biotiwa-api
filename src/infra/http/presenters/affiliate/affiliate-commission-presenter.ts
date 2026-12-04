import type { AffiliateCommission } from '@/domains/main/models/entities/affiliate-commission';
import type { IAffiliateCommissionResponse } from '../../schemas/affiliates/affiliate-commission-schema';

export class AffiliateCommissionPresenter {
	static toHTTP(data: AffiliateCommission): IAffiliateCommissionResponse {
		return {
			id: data.id.toString(),
			affiliate_id: data.affiliateId.toString(),
			order_id: data.orderId.toString(),
			promotion_code: data.promotionCode,
			commission_base_amount: data.commissionBaseAmount,
			commission_rate: data.commissionRate,
			commission_amount: data.commissionAmount,
			currency: data.currency,
			status: data.status,
			available_at: data.availableAt,
			paid_at: data.paidAt,
			canceled_at: data.canceledAt,
			created_at: data.createdAt,
			updated_at: data.updatedAt,
		};
	}
}
