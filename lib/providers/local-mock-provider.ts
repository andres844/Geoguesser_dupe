import { getSeedImagePaths } from '@/lib/locations';
import { StreetViewProvider } from '@/lib/providers/base';
import { LocationSeed, ProviderMedia, ProviderMetadata } from '@/lib/types';

export class LocalMockProvider implements StreetViewProvider {
  readonly id = 'localMock' as const;

  async getMedia(seed: LocationSeed): Promise<ProviderMedia[]> {
    const imagePaths = getSeedImagePaths(seed);

    return imagePaths.map((path, index) => ({
      id: `${seed.id}-${index}`,
      src: path,
      alt: `${seed.title} view ${index + 1}`
    }));
  }

  async getMetadata(seed: LocationSeed): Promise<ProviderMetadata> {
    return {
      title: seed.title,
      country: seed.country,
      region: seed.region,
      heading: seed.heading,
      pitch: seed.pitch,
      zoom: seed.zoom,
      description: seed.description
    };
  }
}
