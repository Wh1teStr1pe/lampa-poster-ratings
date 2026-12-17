// The parts of the Lampa global that the plugin uses.
export interface LampaHost {
  Listener: { follow(event: string, callback: (event: unknown) => void): void };
  Activity?: { active(): unknown };
  Plugins?: { get(): unknown; save(): void };
  Noty?: { show(message: string): void };
  Storage: { field(key: string): unknown };
  SettingsApi: {
    addComponent(options: { component: string; name: string; icon: string }): void;
    addParam(options: {
      component: string;
      param: { name: string; type: 'trigger' | 'button'; default?: boolean };
      field: { name: string };
      onChange: () => void;
    }): void;
  };
  // Values Lampa owns: the plugin checks their type before it uses them.
  Manifest?: { cub_domain?: unknown };
  TMDB?: { key?(): unknown };
  Reguest: new () => LampaRequest;
}

// Lampa's request object, which routes through the native Android bridge.
export interface LampaRequest {
  native(url: string, success: (data: unknown) => void, failure: () => void, body: null, options: {dataType: 'json'}): void;
  timeout?(ms: number): void;
  clear?(): void;
}

declare global {
  interface Window {
    Lampa?: LampaHost;
    appready?: boolean;
    lampaPosterRatingsLoaded?: boolean;
  }
}
