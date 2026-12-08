import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ACCESS_TOKEN: '@luxcms_access_token',
  REFRESH_TOKEN: '@luxcms_refresh_token',
  PATIENT: '@luxcms_patient',
  REMEMBER_ME: '@luxcms_remember_me',
};

let memoryFallback = {
  tokens: null,
  patient: null,
  rememberMe: false,
};

export const saveAuthSession = async ({ tokens, patient, rememberMe = true }) => {
  memoryFallback = {
    tokens: tokens || null,
    patient: patient || null,
    rememberMe: Boolean(rememberMe),
  };

  try {
    if (!rememberMe) {
      await AsyncStorage.multiRemove([
        KEYS.ACCESS_TOKEN,
        KEYS.REFRESH_TOKEN,
        KEYS.PATIENT,
        KEYS.REMEMBER_ME,
      ]);
      return;
    }

    const pairs = [[KEYS.REMEMBER_ME, 'true']];
    if (tokens?.access) {
      pairs.push([KEYS.ACCESS_TOKEN, tokens.access]);
    }
    if (tokens?.refresh) {
      pairs.push([KEYS.REFRESH_TOKEN, tokens.refresh]);
    }
    if (patient) {
      pairs.push([KEYS.PATIENT, JSON.stringify(patient)]);
    }
    await AsyncStorage.multiSet(pairs);
  } catch {
    // Keep in-memory session when AsyncStorage is unavailable
  }
};

export const loadAuthSession = async () => {
  try {
    const entries = await AsyncStorage.multiGet([
      KEYS.ACCESS_TOKEN,
      KEYS.REFRESH_TOKEN,
      KEYS.PATIENT,
      KEYS.REMEMBER_ME,
    ]);
    const map = Object.fromEntries(entries);
    const rememberMe = map[KEYS.REMEMBER_ME] === 'true';

    if (!rememberMe) {
      return memoryFallback;
    }

    const access = map[KEYS.ACCESS_TOKEN] || null;
    const refresh = map[KEYS.REFRESH_TOKEN] || null;
    let patient = null;
    if (map[KEYS.PATIENT]) {
      try {
        patient = JSON.parse(map[KEYS.PATIENT]);
      } catch {
        patient = null;
      }
    }

    return {
      tokens: access || refresh ? { access, refresh } : null,
      patient,
      rememberMe,
    };
  } catch {
    return memoryFallback;
  }
};

export const clearAuthSession = async () => {
  memoryFallback = {
    tokens: null,
    patient: null,
    rememberMe: false,
  };

  try {
    await AsyncStorage.multiRemove([
      KEYS.ACCESS_TOKEN,
      KEYS.REFRESH_TOKEN,
      KEYS.PATIENT,
      KEYS.REMEMBER_ME,
    ]);
  } catch {
    // Ignore storage clear errors
  }
};
