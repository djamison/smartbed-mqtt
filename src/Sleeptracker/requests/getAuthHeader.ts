import { getUnixEpoch } from '@utils/getUnixEpoch';
import { logError, logInfo } from '@utils/logger';
import axios from 'axios';
import { Credentials } from '../options';
import defaultHeaders from './shared/defaultHeaders';
import { buildDefaultPayload } from './shared/defaultPayload';
import { urls } from './shared/urls';

const base64Encode = (str: string): string => Buffer.from(str).toString('base64');

interface AuthToken {
  expirationTimeSecs: number;
  token: string;
}
const authTokens: Record<string, AuthToken> = {};
let expiryFormatLogged = false;

// The session API does not document whether expirationTimeSecs is an absolute epoch or a
// lifetime in seconds. Comparing a lifetime (e.g. 3600) against the current epoch made every
// token look expired, so the add-on logged in again on every refresh. Accept either form.
export const toExpiryEpoch = (expirationTimeSecs: unknown, now: number): number => {
  if (typeof expirationTimeSecs !== 'number' || !Number.isFinite(expirationTimeSecs) || expirationTimeSecs <= 0) {
    return 0;
  }
  if (expirationTimeSecs > now / 2) return expirationTimeSecs;
  return now + expirationTimeSecs;
};

export const getAuthHeader = async (credentials: Credentials) => {
  const { authHost, authRequestUrl } = urls(credentials);
  let authToken = authTokens[credentials.email];
  if (!authToken) {
    authToken = authTokens[credentials.email] = {
      expirationTimeSecs: 0,
      token: '',
    };
  }

  const currentTime = getUnixEpoch() + 60;
  try {
    if (currentTime >= authToken.expirationTimeSecs) {
      const { email, password } = credentials;
      const authHeader = `${email}:${password}`;
      const response = await axios.request({
        method: 'POST',
        url: authRequestUrl,
        headers: {
          ...defaultHeaders,
          Host: authHost,
          Authorization: `Basic ${base64Encode(authHeader)}`,
        },
        data: {
          ...buildDefaultPayload('session', credentials),
          scope: 'scope',
        },
      });
      const { token, expirationTimeSecs } = response.data;
      authToken.token = `Bearer ${token}`;
      const now = getUnixEpoch();
      authToken.expirationTimeSecs = toExpiryEpoch(expirationTimeSecs, now);
      if (!expiryFormatLogged) {
        expiryFormatLogged = true;
        const lifetime = authToken.expirationTimeSecs - now;
        logInfo(
          `[Sleeptracker] Auth token expirationTimeSecs=${
            typeof expirationTimeSecs === 'number' ? expirationTimeSecs : typeof expirationTimeSecs
          }, ` +
            (lifetime > 0
              ? `reusing the token for ~${Math.round(lifetime / 60)} min`
              : 'not reusable, logging in every refresh')
        );
      }
    }
    return authToken.token;
  } catch (err) {
    logError(err);
    return null;
  }
};
