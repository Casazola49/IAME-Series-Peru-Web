// Export all Firestore services
export { eventsService } from './events';
export { newsService } from './news';
export { productsService } from './products';
export { pilotsService } from './pilots';
export { teamsService } from './teams';
export { tracksService } from './tracks';

// Re-export the base service class and collections
export { FirestoreService, COLLECTIONS } from '../firestore';