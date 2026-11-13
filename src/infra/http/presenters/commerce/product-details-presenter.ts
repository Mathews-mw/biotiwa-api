import { ProductDetails } from '@/domains/main/models/value-objects/product-details';
import { ProductShippingProfilePresenter } from './product-shipping-profile-presenter';

import type { IProductDetailsResponseSchema } from '../../schemas/commerce/product-details-schema';

export class ProductDetailsPresenter {
	static toHTTP(data: ProductDetails): IProductDetailsResponseSchema {
		return {
			id: data.id.toString(),
			sku: data.sku,
			slug: data.slug,
			name: data.name,
			short_description: data.shortDescription,
			description: data.description,
			image_url: data.imageUrl,
			pills_per_pack: data.pillsPerPack,
			status: data.status,
			created_at: data.createdAt,
			updated_at: data.updatedAt,
			productShippingProfile: data.productShippingProfile
				? ProductShippingProfilePresenter.toHTTP(data.productShippingProfile)
				: null,
		};
	}
}
