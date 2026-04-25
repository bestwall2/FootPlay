import { format } from "date-fns";

import { IMatch } from "@/types/match";

/**
 * Generates a short, human-readable description for a match.
 *
 * Used as the news-card body and detail-screen lead paragraph. The text
 * is fully derived from the match status and score data — no external
 * editorial source is fetched. This keeps the app fully offline-capable
 * once the scores payload is in cache.
 */
export const buildDescription = (m: IMatch): string => {
  const home = m.home.score ?? 0;
  const away = m.away.score ?? 0;
  const diff = Math.abs(home - away);

  if (m.isLive) {
    const minute =
      m.gameTime > 0 ? `${m.gameTime}'` : m.shortStatusText || "in play";
    if (home === away) {
      return `${m.home.name} and ${m.away.name} are level at ${home}–${away} after ${minute} in this ${m.competitionName} fixture.`;
    }
    const leader = home > away ? m.home.name : m.away.name;
    const trail = home > away ? m.away.name : m.home.name;
    return `${leader} lead ${trail} ${Math.max(home, away)}–${Math.min(home, away)} after ${minute} of action in the ${m.competitionName}.`;
  }

  if (m.hasEnded) {
    if (home === away) {
      return `${m.home.name} and ${m.away.name} played out a ${home}–${away} draw in their ${m.competitionName} clash, splitting the points after a tightly-fought contest.`;
    }
    const winner = m.home.isWinner ? m.home.name : m.away.name;
    const loser = m.home.isWinner ? m.away.name : m.home.name;
    const wScore = m.home.isWinner ? home : away;
    const lScore = m.home.isWinner ? away : home;
    if (diff >= 3) {
      return `${winner} dismantled ${loser} ${wScore}–${lScore} in a commanding ${m.competitionName} performance, leaving little doubt about who the better side was on the day.`;
    }
    return `${winner} edged past ${loser} ${wScore}–${lScore} in their ${m.competitionName} fixture, claiming all three points in a closely contested affair.`;
  }

  let when = "later today";
  try {
    when = `at ${format(new Date(m.startTime), "HH:mm")}`;
  } catch {
    // ignore
  }
  const round = m.roundName ? ` (${m.roundName})` : "";
  return `${m.home.name} host ${m.away.name} ${when} in the ${m.competitionName}${round}. Both sides will be looking to take control of three valuable points.`;
};

/**
 * Generates a longer multi-paragraph article body for the detail page.
 */
export const buildArticle = (m: IMatch): string[] => {
  const home = m.home.score ?? 0;
  const away = m.away.score ?? 0;
  const paras: string[] = [buildDescription(m)];

  if (m.isLive) {
    paras.push(
      `The action continues at pace as both sides search for the next decisive moment. Every touch carries weight in a contest that could swing on a single chance.`,
    );
    if (home + away > 2) {
      paras.push(
        `It's been an open affair so far, with both attacks creating opportunities and the defences struggling to maintain their shape.`,
      );
    } else {
      paras.push(
        `Chances have been at a premium with both teams maintaining tight defensive lines and forcing each other into low-percentage attempts.`,
      );
    }
  } else if (m.hasEnded) {
    if (m.home.isWinner) {
      paras.push(
        `${m.home.name} will take great satisfaction from this result, which moves them forward in the ${m.competitionName} standings and rewards a disciplined display in front of their supporters.`,
      );
      paras.push(
        `${m.away.name}, meanwhile, must regroup quickly and address the issues that proved costly today. The schedule rarely allows for prolonged disappointment at this level.`,
      );
    } else if (m.away.isWinner) {
      paras.push(
        `${m.away.name} pulled off the harder result on the road, an outcome that often defines campaigns at the sharp end of the table.`,
      );
      paras.push(
        `${m.home.name} will be looking for an immediate response when they return to action, with the home faithful expecting a sharper showing next time out.`,
      );
    } else {
      paras.push(
        `Neither side could find a decisive blow as the contest swung from end to end before settling on level terms.`,
      );
      paras.push(
        `Both managers will leave with mixed feelings — a point earned but two dropped given the chances created across the ninety minutes.`,
      );
    }
  } else {
    paras.push(
      `Pre-match talk has centred on form and personnel, with both managers expected to field their strongest available eleven for what shapes up to be a pivotal evening.`,
    );
    if (m.odds) {
      paras.push(
        `The bookmakers are pricing this one carefully — a reflection of how finely balanced the contest looks on paper.`,
      );
    }
  }

  return paras;
};

/**
 * Produces a sub-headline (kicker) for news cards.
 */
export const buildSubtitle = (m: IMatch): string => {
  const time = (() => {
    try {
      return format(new Date(m.startTime), "HH:mm");
    } catch {
      return "";
    }
  })();
  const parts = [m.competitionName];
  if (m.roundName) parts.push(m.roundName);
  if (!m.isLive && !m.hasEnded && time) parts.push(time);
  return parts.join(" · ");
};
