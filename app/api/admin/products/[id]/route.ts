import { NextRequest } from 'next/server';
import { productsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateProductUpdate } from '@/lib/utils/validation';
import { Product } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const { id } = await params;
    const product = await productsService.getById(id);

    if (!product) {
      return createErrorResponse('Product not found', HTTP_STATUS.NOT_FOUND, 'PRODUCT_NOT_FOUND');
    }

    return createSuccessResponse(product);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['PUT']);
    await requireAdminAuth(request);

    const { id } = await params;
    const body = await parseRequestBody<Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>>(request);
    const validatedData = validateProductUpdate(body);

    const existingProduct = await productsService.getById(id);
    if (!existingProduct) {
      return createErrorResponse('Product not found', HTTP_STATUS.NOT_FOUND, 'PRODUCT_NOT_FOUND');
    }

    await productsService.update(id, validatedData);
    const updatedProduct = await productsService.getById(id);

    return createSuccessResponse(updatedProduct, 'Product updated successfully');
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['DELETE']);
    await requireAdminAuth(request);

    const { id } = await params;

    const existingProduct = await productsService.getById(id);
    if (!existingProduct) {
      return createErrorResponse('Product not found', HTTP_STATUS.NOT_FOUND, 'PRODUCT_NOT_FOUND');
    }

    await productsService.delete(id);
    return createSuccessResponse(null, 'Product deleted successfully');
  } catch (error) {
    return handleApiError(error);
  }
}