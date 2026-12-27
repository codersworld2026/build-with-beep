'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

/** The address children type, such as www.buildwithbeep.tech. */
export const SiteName = () => useSyncExternalStore(never, () => window.location.host, () => 'www.buildwithbeep.tech');
