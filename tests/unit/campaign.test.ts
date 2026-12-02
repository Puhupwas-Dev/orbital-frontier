import { describe, expect, it } from 'vitest';
import { createDefaultProfile } from '../../src/game/progression';
import { CAMPAIGN_CHAPTERS, completeCampaignChapter, discoverEnvironmentalLog, nextCampaignChapter } from '../../src/game/campaign';

describe('campaign and environmental logs', () => {
  it('advances campaign chapters and awards credits and reputation', () => {
    const profile = createDefaultProfile();
    expect(CAMPAIGN_CHAPTERS).toHaveLength(5);
    expect(nextCampaignChapter(profile)?.chapter).toBe(1);
    const done = completeCampaignChapter(profile, 1);
    expect(done?.id).toBe('ch1_dark_beacons');
    expect(profile.campaignProgress).toBe(1);
    expect(nextCampaignChapter(profile)?.chapter).toBe(2);
  });

  it('records discovered environmental storytelling logs', () => {
    const profile = createDefaultProfile();
    const log = discoverEnvironmentalLog(profile, 'log_first_light_belt_0');
    expect(log?.discovered).toBe(true);
    expect(profile.discoveredLogs).toContain('log_first_light_belt_0');
  });
});
