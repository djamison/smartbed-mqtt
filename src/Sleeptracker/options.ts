import { getRootOptions } from '@utils/options';

export type Type = 'tempur' | 'beautyrest' | 'serta';

export interface Credentials {
  email: string;
  password: string;
  type?: Type;
}

interface OptionsJson {
  sleeptrackerRefreshFrequency: number;
  sleeptrackerCredentials: Credentials[];
}

const options: OptionsJson = getRootOptions();

export const getUsers = () => {
  const credentials = options.sleeptrackerCredentials;
  if (Array.isArray(credentials)) {
    return credentials;
  }
  return [credentials];
};
// In seconds (upstream used minutes). Anything under a minute is almost certainly an old
// minutes value, and polling the cloud that often risks being rate limited.
export const MIN_REFRESH_SECONDS = 60;
export const getRefreshFrequency = () =>
  Math.max(Number(options.sleeptrackerRefreshFrequency) || 0, MIN_REFRESH_SECONDS);
