// The parts of the Lampa global that the presentation uses.
export interface LampaHost {
  Listener: { follow(event: string, callback: (event: unknown) => void): void };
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
}
