import type { IOrderItemDetailsResponseSchema } from '../../schemas/order/order-item-details-schema';

import { ProductDetailsPresenter } from '../commerce/product-details-presenter';
import { OrderItemDetails } from '@/domains/main/models/value-objects/order-item-details';

export class OrderItemDetailsPresenter {
	static toHTTP(data: OrderItemDetails): IOrderItemDetailsResponseSchema {
		return {
			id: data.id.toString(),
			order_id: data.orderId.toString(),
			product_id: data.productId ? data.productId.toString() : null,
			type: data.type,
			name: data.name,
			sku: data.sku,
			quantity: data.quantity,
			unit_amount: data.unitAmount,
			total_amount: data.totalAmount,
			metadata: data.metadata ?? null,
			created_at: data.createdAt,
			product: data.product ? ProductDetailsPresenter.toHTTP(data.product) : null,
		};
	}
}
