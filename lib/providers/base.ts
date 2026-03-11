import { LocationSeed, ProviderKind, ProviderMedia, ProviderMetadata } from '@/lib/types';

export interface StreetViewProvider {
  readonly id: ProviderKind;
  getMedia(seed: LocationSeed): Promise<ProviderMedia[]>;
  getMetadata(seed: LocationSeed): Promise<ProviderMetadata>;
}
