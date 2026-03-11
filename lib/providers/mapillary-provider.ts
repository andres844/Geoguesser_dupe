import { StreetViewProvider } from '@/lib/providers/base';
import { LocationSeed, ProviderMedia, ProviderMetadata } from '@/lib/types';

export class MapillaryProvider implements StreetViewProvider {
  readonly id = 'mapillary' as const;

  async getMedia(_seed: LocationSeed): Promise<ProviderMedia[]> {
    throw new Error('MapillaryProvider is not implemented in local MVP mode.');
  }

  async getMetadata(_seed: LocationSeed): Promise<ProviderMetadata> {
    throw new Error('MapillaryProvider is not implemented in local MVP mode.');
  }
}
