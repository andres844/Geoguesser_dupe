import { StreetViewProvider } from '@/lib/providers/base';
import { LocationSeed, ProviderMedia, ProviderMetadata } from '@/lib/types';

export class GoogleStreetViewProvider implements StreetViewProvider {
  readonly id = 'googleStreetView' as const;

  async getMedia(_seed: LocationSeed): Promise<ProviderMedia[]> {
    throw new Error('GoogleStreetViewProvider is not implemented in local MVP mode.');
  }

  async getMetadata(_seed: LocationSeed): Promise<ProviderMetadata> {
    throw new Error('GoogleStreetViewProvider is not implemented in local MVP mode.');
  }
}
