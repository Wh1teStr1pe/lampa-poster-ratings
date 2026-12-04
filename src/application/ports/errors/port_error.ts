// A failure that crosses a port. `kind` classifies it; `reason` keeps the underlying cause.
export abstract class PortError<Kind extends string> extends Error {
  protected abstract readonly port: string;

  constructor(readonly kind: Kind, readonly reason?: unknown) {
    super(kind);
  }

  code(): string {
    return this.port + '.' + this.kind;
  }
}
