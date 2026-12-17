export interface Dispatch {
  add(run: () => Promise<void>): Promise<void>;
}
export type DispatchFactory = (capacity: number) => Dispatch;
