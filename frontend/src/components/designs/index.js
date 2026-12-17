import { CleanCard, CleanGrid, CleanPage } from './Clean';
import { PosterCard, PosterGrid, PosterPage } from './PosterWall';
import { LightsCard, LightsGrid, LightsPage } from './HouseLights';
import { TimesCard, TimesGrid, TimesPage } from './SetTimes';

// What each design supplies: its search page, one show's card, and a grid of them.
export const DESIGN_PARTS = {
	clean: { Page: CleanPage, Card: CleanCard, CardGrid: CleanGrid },
	posters: { Page: PosterPage, Card: PosterCard, CardGrid: PosterGrid },
	lights: { Page: LightsPage, Card: LightsCard, CardGrid: LightsGrid },
	times: { Page: TimesPage, Card: TimesCard, CardGrid: TimesGrid },
};
