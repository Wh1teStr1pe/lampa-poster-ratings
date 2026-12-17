import type { PreloadScope } from '../../session/preload_scope';
import type { Factory } from '../../ports/system/lifecycle';
import type { RatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import type { Clock } from '../../ports/system/clock';
import type { Diagnostics } from '../../ports/system/diagnostics';
import type { Scheduler } from '../../ports/system/scheduler';
import type { EpochTickets } from '../../session/cache_epoch';
import type { TitleHolds, TitleReadiness } from '../../session/title_roles';
import type { ObserveCard } from './observe_card';
import type { ShowPosterRatings } from './show_poster_ratings';
import type { ViewRefresh } from './refresh_title_ratings';

export interface TrackDependencies {
  readonly displayed?: PreloadScope['displayed'];
  readonly covers?: PreloadScope['covers'];
  readonly createView: Factory;
  readonly titles: TitleReadiness & TitleHolds;
  readonly epoch: EpochTickets;
  readonly clock: Clock;
  readonly policy: RatingsPolicy;
  readonly scheduler: Scheduler;
  readonly diagnostics: Diagnostics;
  readonly show: ShowPosterRatings;
  readonly observe: ObserveCard;
  readonly refresh: ViewRefresh;
}
