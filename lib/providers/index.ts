import { StreetViewProvider } from '@/lib/providers/base';
import { GoogleStreetViewProvider } from '@/lib/providers/google-street-view-provider';
import { LocalMockProvider } from '@/lib/providers/local-mock-provider';
import { MapillaryProvider } from '@/lib/providers/mapillary-provider';
import { ProviderKind } from '@/lib/types';

const providers: Record<ProviderKind, StreetViewProvider> = {
  localMock: new LocalMockProvider(),
  googleStreetView: new GoogleStreetViewProvider(),
  mapillary: new MapillaryProvider()
};

export function getProvider(providerId: ProviderKind): StreetViewProvider {
  return providers[providerId] ?? providers.localMock;
}
