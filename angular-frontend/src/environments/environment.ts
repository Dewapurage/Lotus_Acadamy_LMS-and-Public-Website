interface LotusRuntimeEnv {
  apiUrl?: string;
  publicApiUrl?: string;
  lmsApiUrl?: string;
  backendApiUrl?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

const runtimeEnv: LotusRuntimeEnv =
  (typeof globalThis !== 'undefined' && (globalThis as { __LOTUS_ENV__?: LotusRuntimeEnv }).__LOTUS_ENV__) || {};

export const environment = {
  production: false,
  // Local dev routes /api/v1 through proxy.conf.json -> Express (:3000) or override via env.js
  apiUrl: runtimeEnv.apiUrl || '/api/v1',
  publicApiUrl: runtimeEnv.publicApiUrl || 'http://localhost:3000/api/v1',
  lmsApiUrl: runtimeEnv.lmsApiUrl || 'http://localhost:8080/api/v1',
  backendApiUrl: runtimeEnv.backendApiUrl || 'http://localhost:3000',
  supabase: {
    url: runtimeEnv.supabaseUrl || 'https://lsktpfsocvdujkzkzudh.supabase.co',
    anonKey: runtimeEnv.supabaseAnonKey || 'sb_publishable_WX2_VEXPheZqHHen5u3kBQ_rOz3ZFo5'
  }
};
