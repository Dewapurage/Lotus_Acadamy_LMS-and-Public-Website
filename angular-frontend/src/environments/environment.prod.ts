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
  production: true,
  apiUrl: runtimeEnv.apiUrl || '/api/v1',
  publicApiUrl: runtimeEnv.publicApiUrl || '/api/v1',
  lmsApiUrl: runtimeEnv.lmsApiUrl || '/api/v1',
  backendApiUrl: runtimeEnv.backendApiUrl || '',
  supabase: {
    url: runtimeEnv.supabaseUrl || 'https://wjpiowwyfxullbilkfgc.supabase.co',
    anonKey: runtimeEnv.supabaseAnonKey || 'sb_publishable_20NdNdt-Eh3kGuDGm6PBYQ_JIwOlcHz'
  }
};
