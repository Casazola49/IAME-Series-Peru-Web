import { NextRequest } from 'next/server';
import { productsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['GET']);

    const { id } = await params;
    const product = await productsService.getById(id);

    if (!product) {
      return createErrorResponse(
        'Product not found',
        HTTP_STATUS.NOT_FOUND,
        'PRODUCT_NOT_FOUND'
      );
    }

    return createSuccessResponse(product);
  } catch (error) {
    return handleApiError(error);
  }
}