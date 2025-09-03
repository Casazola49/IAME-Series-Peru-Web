import { NextRequest } from 'next/server';
import { tracksService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  getQueryParam,
} from '@/lib/utils/api-helpers';
import {
  sampleTracks,
  getTracksByLocation,
  getTracksWithRecords,
  getTracksWith3D,
  getUniqueLocations,
  searchTracks,
  getTracksByLength,
} from '@/lib/data/sample-tracks';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);

    const location = getQueryParam(request, 'location');
    const search = getQueryParam(request, 'search');
    const with3d = getQueryParam(request, 'with3d');
    const withRecords = getQueryParam(request, 'withRecords');
    const locations = getQueryParam(request, 'locations');
    const byLength = getQueryParam(request, 'byLength');

    let tracks;

    if (locations === 'true') {
      // Use sample data for now, can be replaced with Firebase service later
      const uniqueLocations = getUniqueLocations();
      return createSuccessResponse(uniqueLocations);
    } else if (search) {
      tracks = searchTracks(search);
    } else if (with3d === 'true') {
      tracks = getTracksWith3D();
    } else if (withRecords === 'true') {
      tracks = getTracksWithRecords();
    } else if (byLength === 'true') {
      tracks = getTracksByLength();
    } else if (location) {
      tracks = getTracksByLocation(location);
    } else {
      // Use sample data for testing
      tracks = sampleTracks;
    }

    return createSuccessResponse(tracks);
  } catch (error) {
    return handleApiError(error);
  }
}