import { NextRequest } from 'next/server';
import { productsService } from '@/lib/firebase/services';
import { sampleProducts, getFeaturedProducts, getProductsByCategory } from '@/lib/data/sample-products';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  getQueryParam,
} from '@/lib/utils/api-helpers';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);

    const category = getQueryParam(request, 'category');
    const featured = getQueryParam(request, 'featured');
    const carousel = getQueryParam(request, 'carousel');
    const with3d = getQueryParam(request, 'with3d');
    const search = getQueryParam(request, 'search');

    let products;

    // Use sample data for now, can be switched to Firebase later
    if (search) {
      const searchTerm = search.toLowerCase();
      products = sampleProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
      );
    } else if (carousel) {
      const limit = parseInt(getQueryParam(request, 'limit') || '6');
      products = getFeaturedProducts().slice(0, limit);
    } else if (with3d === 'true') {
      products = sampleProducts.filter(product => product.model3dUrl);
    } else if (featured === 'true') {
      products = getFeaturedProducts();
    } else if (category) {
      products = getProductsByCategory(category);
    } else {
      products = sampleProducts;
    }

    return createSuccessResponse(products);
  } catch (error) {
    return handleApiError(error);
  }
}