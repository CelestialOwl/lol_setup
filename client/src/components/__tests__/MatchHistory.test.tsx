import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MatchHistory from "../MatchHistory";
import { buildMockSummonerData, createMatch } from "@/test/fixtures/riot";

describe("MatchHistory", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-28T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("renders richer match details without redundant team header labels", () => {
    render(
      <MatchHistory
        summonerData={buildMockSummonerData(Date.now())}
        region="euw1"
      />
    );

    const secondMatchCard = screen.getByTestId("match-card-EUW1_100002");

    expect(screen.getByText("Recent Matches (2)")).toBeInTheDocument();
    expect(screen.getByText("2d ago")).toBeInTheDocument();
    expect(within(secondMatchCard).getAllByText(/196/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Your Team/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Enemy Team/i)).not.toBeInTheDocument();
  });

  it("renders roster entries as clickable profile links with per-player KDA", () => {
    const referenceTime = new Date("2026-04-28T12:00:00.000Z").getTime();

    render(
      <MatchHistory
        summonerData={buildMockSummonerData(referenceTime)}
        region="euw1"
      />
    );

    const firstMatchCard = screen.getByTestId("match-card-EUW1_100001");
    expect(within(firstMatchCard).getAllByText(/#/i).length).toBeGreaterThan(0);

    // Every participant card links to their summoner profile route
    const rosterLinks = within(firstMatchCard).getAllByRole("link");
    expect(rosterLinks).toHaveLength(10);
    expect(
      rosterLinks.map((el) => el.getAttribute("href"))
    ).toEqual(
      expect.arrayContaining([
        "/summoner/euw1/Khoji-777",
        "/summoner/euw1/SkyScout-EUW",
        "/summoner/euw1/VoidCaller-EUW",
      ])
    );

    // Every participant row displays their CS and K/D/A + ratio
    // Grid order: [allyTop, enemyTop, allyJungle, enemyJungle, allyMid, enemyMid, ...]
    const csCells = within(firstMatchCard).getAllByTestId("roster-cs");
    expect(csCells).toHaveLength(10);
    expect(within(csCells[4]).getByText("196")).toBeInTheDocument();
    expect(within(csCells[4]).getByText("6.3/m")).toBeInTheDocument();

    const kdaCells = within(firstMatchCard).getAllByTestId("roster-kda");
    expect(kdaCells).toHaveLength(10);
    expect(within(firstMatchCard).getByText("5/4/6")).toBeInTheDocument();
    expect(within(firstMatchCard).getByText("2.75:1")).toBeInTheDocument();
  });

  it("renders Match Summary inside the top profile card above the match list", () => {
    render(
      <MatchHistory
        summonerData={buildMockSummonerData(Date.now())}
        region="euw1"
      />
    );

    const summaryHeading = screen.getByRole("heading", {
      name: "Match Summary",
    });
    const recentMatchesHeading = screen.getByRole("heading", {
      name: /Recent Matches/i,
    });

    expect(
      summaryHeading.compareDocumentPosition(recentMatchesHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("renders lane-by-lane damage and gold differences plus team objectives", () => {
    render(
      <MatchHistory
        summonerData={buildMockSummonerData(Date.now())}
        region="euw1"
      />
    );

    const firstMatchCard = screen.getByTestId("match-card-EUW1_100001");
    const laneDmgDiffs = within(firstMatchCard).getAllByTestId(
      "lane-damage-diff"
    );
    const laneGoldDiffs = within(firstMatchCard).getAllByTestId(
      "lane-gold-diff"
    );

    expect(laneDmgDiffs).toHaveLength(5);
    expect(laneGoldDiffs).toHaveLength(5);

    // Mid matchup: Khoji (24,876 dmg, 14,520g) vs VoidCaller (19,876 dmg, 11,520g)
    expect(laneDmgDiffs[2]).toHaveTextContent("◀ +5.0k");
    expect(laneGoldDiffs[2]).toHaveTextContent("+3.0k");

    // Jungle matchup: BluePath (15,200 dmg, 11,100g) vs SmiteDiff (18,700 dmg, 12,400g)
    expect(laneDmgDiffs[1]).toHaveTextContent("-3.5k ▶");
    expect(laneGoldDiffs[1]).toHaveTextContent("-1.3k");

    // Objectives on both sides (winning ally team: 1 Baron, 3 Dragons; enemy team: 0 Barons, 1 Dragon)
    const allyObjectives = within(firstMatchCard).getByTestId("ally-objectives");
    const enemyObjectives =
      within(firstMatchCard).getByTestId("enemy-objectives");

    expect(
      within(allyObjectives).getByLabelText("Baron Nashor: 1")
    ).toBeInTheDocument();
    expect(
      within(allyObjectives).getByLabelText("Dragons: 3")
    ).toBeInTheDocument();
    expect(
      within(enemyObjectives).getByLabelText("Baron Nashor: 0")
    ).toBeInTheDocument();
    expect(
      within(enemyObjectives).getByLabelText("Dragons: 1")
    ).toBeInTheDocument();
  });

  it("paginates cleanly across 0-10, 10-20, and 20-30 match ranges", async () => {
    vi.useRealTimers();
    const referenceTime = new Date("2026-04-28T12:00:00.000Z").getTime();
    const baseData = buildMockSummonerData(referenceTime);

    const makeRange = (startIdx: number, count: number) =>
      Array.from({ length: count }, (_, i) =>
        createMatch(
          `EUW1_${200000 + startIdx + i}`,
          referenceTime,
          (startIdx + i + 1) * 3600 * 1000,
          { win: (startIdx + i) % 2 === 0 }
        )
      );

    const initialTen = makeRange(0, 10);
    const secondTen = makeRange(10, 10);
    const finalTwo = makeRange(20, 2);

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          puuid: "player-khoji",
          matches: secondTen,
          total: 10,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          puuid: "player-khoji",
          matches: finalTwo,
          total: 2,
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MatchHistory
        summonerData={{
          ...baseData,
          matchHistory: initialTen.map((m) => m.metadata.matchId),
          matches: initialTen,
        }}
        region="euw1"
      />
    );

    expect(screen.getByText("Recent Matches (10)")).toBeInTheDocument();

    // First click -> fetches 10-20 range (start=10&limit=10)
    fireEvent.click(screen.getByRole("button", { name: /load more matches/i }));
    await waitFor(() => {
      expect(screen.getByText("Recent Matches (20)")).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/summoner/player-khoji/matches?region=euw1&start=10&limit=10"
    );

    // Second click -> fetches 20-30 range (start=20&limit=10)
    fireEvent.click(screen.getByRole("button", { name: /load more matches/i }));
    await waitFor(() => {
      expect(screen.getByText("Recent Matches (22)")).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/summoner/player-khoji/matches?region=euw1&start=20&limit=10"
    );
    expect(screen.getByText("No more matches to load")).toBeInTheDocument();
  });
});
