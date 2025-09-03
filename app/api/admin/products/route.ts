import { NextRequest } from 'next/server';
import { productsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateProduct } from '@/lib/utils/validation';
import { Product } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const products = await productsService.getAllProducts();
    return createSuccessResponse(products);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    validateMethod(request, ['POST']);
    await requireAdminAuth(request);

    const body = await parseRequestBody<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>(request);
    const validatedData = validateProduct(body);

    // The service will automatically add createdAt and updatedAt
    const productId = await productsService.create(validatedData as Omit<Product, 'id'>);
    const createdProduct = await productsService.getById(productId);

    return createSuccessResponse(
      createdProduct,
      'Product created successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleApiError(error);
  }
}