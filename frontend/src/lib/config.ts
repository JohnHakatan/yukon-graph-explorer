declare global {
  interface Window {
    APP_CONFIG?: {
      API_BASE_URL?: string;
    };
  }
}

export function getApiBaseUrl(): string {
  return window.APP_CONFIG?.API_BASE_URL || '';
}
