import { orderBy, where, limit, QueryConstraint } from 'firebase/firestore';
import { FirestoreService, COLLECTIONS } from '../firestore';
import { Product } from '../../types';

class ProductsService extends FirestoreService<Product> {
  constructor() {
    super(COLLECTIONS.PRODUCTS);
  }

  // Get all products ordered by order field, then by name
  async getAllProducts(): Promise<Product[]> {
    return this.getAll([orderBy('order', 'asc'), orderBy('name', 'asc')]);
  }

  // Get featured products
  async getFeaturedProducts(): Promise<Product[]> {
    return this.getAll([
      where('featured', '==', true),
      orderBy('order', 'asc')
    ]);
  }

  // Get products by category
  async getProductsByCategory(category: string): Promise<Product[]> {
    return this.getAll([
      where('category', '==', category),
      orderBy('order', 'asc'),
      orderBy('name', 'asc')
    ]);
  }

  // Get products for carousel (featured products with limit)
  async getCarouselProducts(limitCount: number = 6): Promise<Product[]> {
    return this.getAll([
      where('featured', '==', true),
      orderBy('order', 'asc'),
      limit(limitCount)
    ]);
  }

  // Get products with 3D models
  async getProductsWith3D(): Promise<Product[]> {
    return this.getAll([
      where('model3dUrl', '!=', null),
      orderBy('order', 'asc')
    ]);
  }

  // Search products by name (client-side filtering for now)
  async searchProducts(searchTerm: string): Promise<Product[]> {
    const allProducts = await this.getAllProducts();
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    return allProducts.filter(product =>
      product.name.toLowerCase().includes(lowerSearchTerm) ||
      product.description.toLowerCase().includes(lowerSearchTerm) ||
      product.category.toLowerCase().includes(lowerSearchTerm)
    );
  }
}

export const productsService = new ProductsService();