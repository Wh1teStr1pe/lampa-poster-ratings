import { engine as queries } from '../../infrastructure/system/query_engine';
import { dispatch } from '../../infrastructure/system/dispatch';
import { engine } from '../../infrastructure/system/machine';
import { signalChannel } from '../../infrastructure/system/signal_channel';
import { composePosterRatingsParts } from '../../application/composition/compose_poster_ratings';
import type { DiagnosticEvent } from '../../application/ports/system/diagnostics';
import { RatingsSourceError, type RatingsSource, type RegisterCancellation } from '../../application/ports/external/ratings_source';
import type { Scheduler } from '../../application/ports/system/scheduler';
import type { RatedTitleRepository } from '../../application/ports/repositories/title_repository';
import type { TitleRatings } from '../../application/dto/title_ratings';
import type { MediaKey } from '../../domain/value_objects/media_key';
import { ratingSources } from '../../domain/value_objects/rating_source';
import { policyFor } from '../../domain/value_objects/ratings_policy';
import type { Ratings } from '../../domain/value_objects/ratings';
import { asRatings, type RawScore } from './builders';
import { manualScheduler } from './manual_scheduler';

export interface ScriptedSource {
  fetch(media: MediaKey, onCancel?: RegisterCancellation): Promise<{ imdb?: RawScore; kp?: RawScore }>;
}

function isRatingsSource(source: ScriptedSource | RatingsSource): source is RatingsSource {
  return 'provides' in source;
}

// A test source that keeps the port's contract: any failure becomes a RatingsSourceError.
export function scriptedSource(script: ScriptedSource): RatingsSource {
  return {
    provides: ratingSources,
    async fetch(media, onCancel) {
      try { return asRatings(await script.fetch(media, onCancel)); }
      catch (error) { throw error instanceof RatingsSourceError ? error : new RatingsSourceError('transport', error); }
    },
  };
}

// Composes the application exactly like bootstrap, with controlled ports.
export function createCore(repository: RatedTitleRepository, source: ScriptedSource | RatingsSource, now: () => number,
  scheduler: Scheduler = manualScheduler().scheduler) {
  const diagnostics: DiagnosticEvent[] = [];
  const ratingsSource: RatingsSource = isRatingsSource(source) ? source : scriptedSource(source);
  const app = composePosterRatingsParts({
    lifecycle: engine, dispatch, queries, openChannel: signalChannel,
    repository, source: ratingsSource, clock: { now }, scheduler,
    diagnostics: { report: event => { diagnostics.push(event); } },
    tmdbCatalogs: ['cub', 'tmdb'],
  });
  return {
    ...app,
    store: app.titles,
    diagnostics,
    peek: (media: MediaKey): Ratings | TitleRatings => app.titles.peek(media)?.ratings ?? { imdb: null, kp: null },
    fresh: (media: MediaKey, card: Ratings, selection: { imdb: boolean; kp: boolean }) =>
      app.titles.peek(media)?.satisfies(card, selection, now(), policyFor(ratingsSource.provides)) ?? false,
    refreshed: (media: MediaKey) => new Promise<TitleRatings>(resolve => app.refresh(media, resolve)),
  };
}
