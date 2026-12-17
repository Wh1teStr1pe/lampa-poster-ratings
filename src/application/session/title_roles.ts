import type { RatedTitle, RatedTitleView } from '../../domain/entities/rated_title';
import type { MediaKey } from '../../domain/value_objects/media_key';
import type { Ratings } from '../../domain/value_objects/ratings';
import type { Cancel } from '../ports/system/cancel';

// Reading what memory knows. A reader cannot change a title.
export interface TitleLookup {
  peek(key: MediaKey): RatedTitleView | undefined;
}

// Only titles backed by a successful read may skip further storage work.
export interface TitleReadiness extends TitleLookup {
  needsRecovery(key: MediaKey): boolean;
}

// A visible view keeps its title in memory until it releases the hold.
export interface TitleHolds {
  hold(key: MediaKey, changed?: (ratings: Ratings) => unknown): Cancel;
}

// Loading, changing and saving titles: the role of the use cases that change ratings.
export interface TitleRecords {
  current(key: MediaKey): RatedTitle | undefined;
  // During an outage, return a provisional title whose changes stay in memory.
  acquire(key: MediaKey): Promise<RatedTitle>;
  save(title: RatedTitle): void;
}

export interface TitleObservations extends TitleRecords {
  finishRecovery(title: RatedTitle): void;
}

export interface TitleReset {
  clear(): Promise<void>;
}

export type TitleStore = TitleObservations & TitleReadiness & TitleHolds & TitleReset & {
  load(key: MediaKey): Promise<RatedTitle | null>;
};
