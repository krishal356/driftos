import { LemmaClient } from 'lemma-sdk';

let API_URL = 'http://localhost:8711';
let AUTH_URL = 'http://localhost:8711/auth';

if (typeof window !== 'undefined') {
  const hostname = window.location.hostname;
  if (hostname && (hostname.includes('sslip.io') || hostname.includes('gitpod') || hostname.includes('codespaces'))) {
    API_URL = `${window.location.protocol}//${hostname}:8711`;
    AUTH_URL = `${window.location.protocol}//${hostname}:8711/auth`;
  }
}

export const lemmaClient = new LemmaClient({
  apiUrl: API_URL,
  authUrl: AUTH_URL,
  podId: typeof window !== 'undefined' ? localStorage.getItem('lemma_pod_id') || undefined : undefined,
});

if (typeof window !== 'undefined') {
  const envToken = import.meta.env.VITE_LEMMA_TOKEN;
  const envPodId = import.meta.env.VITE_LEMMA_POD_ID;

  if (envToken) {
    localStorage.setItem('lemma_token', envToken);
  } else if (!localStorage.getItem('lemma_token')) {
    localStorage.setItem('lemma_token', 'dev-token-driftos');
  }

  if (envPodId) {
    localStorage.setItem('lemma_pod_id', envPodId);
    lemmaClient.setPodId(envPodId);
  }
}

export default lemmaClient;
