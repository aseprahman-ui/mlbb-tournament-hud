export const SAMPLE_TEAMS = [
  'RRQ Hoshi', 'ONIC Esports', 'EVOS Glory', 'Bigetron Alpha',
  'Alter Ego', 'Liquid ID', 'Geek Fam', 'Dewa United'
];

export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getWinsRequired(bestOf) {
  return Math.ceil(bestOf / 2);
}

export function generateMatches(teams, format, useSeedOrder = false) {
  const ordered = useSeedOrder
    ? [...teams].sort((a, b) => {
        const seedA = a.seed ? Number(a.seed) : Number.MAX_SAFE_INTEGER;
        const seedB = b.seed ? Number(b.seed) : Number.MAX_SAFE_INTEGER;
        return seedA - seedB;
      })
    : shuffleArray(teams);

  const n = ordered.length;
  const generated = [];

  if (n < 2) return [];

  // === ROUND ROBIN ===
  if (format === 'round_robin') {
    let idCounter = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        generated.push({
          id: `RR-${idCounter}`,
          label: `M${idCounter}`,
          bracket: 'group',
          round: 1,
          order: idCounter,
          team1: ordered[i],
          team2: ordered[j],
          seed1: useSeedOrder ? (ordered[i].seed || i + 1) : null,
          seed2: useSeedOrder ? (ordered[j].seed || j + 1) : null,
          score1: 0,
          score2: 0,
          winner: null,
          nextMatchId: null,
          nextSlot: null,
          loserNextMatchId: null,
          loserNextSlot: null,
          winToLabel: null,
          loseToLabel: null,
        });
        idCounter++;
      }
    }
    return generated;
  }

  // === HITUNG UKURAN BAGAN PAS (PLAY-IN SYSTEM) ===
  const targetSize = Math.pow(2, Math.floor(Math.log2(n)));
  const playInCount = n - targetSize;
  const totalUpperRounds = Math.log2(targetSize);

  const upperMap = {};
  for (let r = 1; r <= totalUpperRounds; r++) {
    const count = targetSize / Math.pow(2, r);
    upperMap[r] = [];
    for (let m = 0; m < count; m++) {
      const label = r === totalUpperRounds ? 'UF' : `U${r}-${m + 1}`;
      const match = {
        id: label,
        label,
        bracket: 'upper',
        round: r,
        order: m + 1,
        team1: null,
        team2: null,
        seed1: null,
        seed2: null,
        score1: 0,
        score2: 0,
        winner: null,
        nextMatchId: null,
        nextSlot: null,
        loserNextMatchId: null,
        loserNextSlot: null,
        winToLabel: null,
        loseToLabel: null,
      };
      upperMap[r].push(match);
      generated.push(match);
    }
  }

  for (let r = 1; r < totalUpperRounds; r++) {
    upperMap[r].forEach((m, idx) => {
      const nextIdx = Math.floor(idx / 2);
      const nextMatch = upperMap[r + 1][nextIdx];
      m.nextMatchId = nextMatch.id;
      m.nextSlot = idx % 2 === 0 ? 'team1' : 'team2';
      m.winToLabel = nextMatch.label;
    });
  }

  // === LOWER BRACKET & GRAND FINAL ===
  let lowerMap = {};
  let grandFinal = null;

  if (format === 'double' && totalUpperRounds >= 2) {
    const totalLowerRounds = (totalUpperRounds - 1) * 2;
    for (let lr = 1; lr <= totalLowerRounds; lr++) {
      const exponent = Math.ceil(lr / 2) + 1;
      const count = Math.max(1, targetSize / Math.pow(2, exponent));
      lowerMap[lr] = [];
      for (let m = 0; m < count; m++) {
        const label = lr === totalLowerRounds ? 'LF' : `L${lr}-${m + 1}`;
        const match = {
          id: label,
          label,
          bracket: 'lower',
          round: lr,
          order: m + 1,
          team1: null,
          team2: null,
          seed1: null,
          seed2: null,
          score1: 0,
          score2: 0,
          winner: null,
          nextMatchId: null,
          nextSlot: null,
          loserNextMatchId: null,
          loserNextSlot: null,
          winToLabel: null,
          loseToLabel: 'GUGUR',
        };
        lowerMap[lr].push(match);
        generated.push(match);
      }
    }

    for (let lr = 1; lr < totalLowerRounds; lr++) {
      const curMatches = lowerMap[lr];
      const nextMatches = lowerMap[lr + 1];
      curMatches.forEach((m, idx) => {
        if (nextMatches.length === curMatches.length) {
          m.nextMatchId = nextMatches[idx].id;
          m.nextSlot = 'team2';
          m.winToLabel = nextMatches[idx].label;
        } else {
          const nextIdx = Math.floor(idx / 2);
          m.nextMatchId = nextMatches[nextIdx].id;
          m.nextSlot = idx % 2 === 0 ? 'team1' : 'team2';
          m.winToLabel = nextMatches[nextIdx].label;
        }
      });
    }

    upperMap[1].forEach((m, idx) => {
      const targetIdx = Math.floor(idx / 2);
      const target = lowerMap[1]?.[targetIdx];
      if (target) {
        m.loserNextMatchId = target.id;
        m.loserNextSlot = idx % 2 === 0 ? 'team1' : 'team2';
        m.loseToLabel = target.label;
      }
    });

    for (let ur = 2; ur <= totalUpperRounds; ur++) {
      const targetLR = (ur - 1) * 2;
      if (lowerMap[targetLR]) {
        upperMap[ur].forEach((m, idx) => {
          const target = lowerMap[targetLR][idx] || lowerMap[targetLR][0];
          if (target) {
            m.loserNextMatchId = target.id;
            m.loserNextSlot = 'team1';
            m.loseToLabel = target.label;
          }
        });
      }
    }

    grandFinal = {
      id: 'GF',
      label: 'GF',
      bracket: 'final',
      round: 1,
      order: 1,
      team1: null,
      team2: null,
      seed1: null,
      seed2: null,
      score1: 0,
      score2: 0,
      winner: null,
      nextMatchId: null,
      nextSlot: null,
      loserNextMatchId: null,
      loserNextSlot: null,
      winToLabel: 'JUARA',
      loseToLabel: 'RUNNER-UP',
    };
    generated.push(grandFinal);

    const upperFinal = upperMap[totalUpperRounds][0];
    upperFinal.nextMatchId = grandFinal.id;
    upperFinal.nextSlot = 'team1';
    upperFinal.winToLabel = 'GF';

    const lowerFinal = lowerMap[totalLowerRounds][0];
    lowerFinal.nextMatchId = grandFinal.id;
    lowerFinal.nextSlot = 'team2';
    lowerFinal.winToLabel = 'GF';
  }

  // === PLAY-IN (ROUND 0) SEIMBANG ATAS-BAWAH ===
  const playInMatches = [];
  let teamIdx = 0;

  if (playInCount > 0) {
    const totalR1 = upperMap[1].length;
    const half = Math.ceil(totalR1 / 2);

    for (let i = 0; i < playInCount; i++) {
      const label = `PI-${i + 1}`;
      // PI-1 -> U1-1 (paruh atas), PI-2 -> U1-5 (paruh bawah), PI-3 -> U1-2, PI-4 -> U1-6, dst.
      const r1Idx = i % 2 === 0 ? Math.floor(i / 2) : half + Math.floor(i / 2);
      const r1Slot = 'team2';
      const targetMatch = upperMap[1][r1Idx];

      const t1 = ordered[teamIdx++];
      const t2 = ordered[teamIdx++];
      const s1 = teamIdx - 1;
      const s2 = teamIdx;

      const piMatch = {
        id: label,
        label,
        bracket: 'upper',
        round: 0,
        order: i + 1,
        team1: t1,
        team2: t2,
        seed1: t1?.seed || s1,
        seed2: t2?.seed || s2,
        score1: 0,
        score2: 0,
        winner: null,
        nextMatchId: targetMatch.id,
        nextSlot: r1Slot,
        loserNextMatchId: null,
        loserNextSlot: null,
        winToLabel: targetMatch.label,
        loseToLabel: 'GUGUR',
      };

      if (format === 'double' && lowerMap[1]) {
        const lpLabel = `LPI-${i + 1}`;
        const lowerTargetIdx = Math.floor(r1Idx / 2);
        const lowerTarget = lowerMap[1][lowerTargetIdx];
        const lowerSlot = r1Idx % 2 === 0 ? 'team1' : 'team2';

        const lpiMatch = {
          id: lpLabel,
          label: lpLabel,
          bracket: 'lower',
          round: 0,
          order: i + 1,
          team1: null,
          team2: null,
          seed1: null,
          seed2: null,
          score1: 0,
          score2: 0,
          winner: null,
          nextMatchId: lowerTarget.id,
          nextSlot: lowerSlot,
          loserNextMatchId: null,
          loserNextSlot: null,
          winToLabel: lowerTarget.label,
          loseToLabel: 'GUGUR',
        };

        // Kalah dari PI-x -> masuk team1 LPI-x
        piMatch.loserNextMatchId = lpiMatch.id;
        piMatch.loserNextSlot = 'team1';
        piMatch.loseToLabel = lpiMatch.label;

        // Kalah dari U1 targetMatch -> masuk team2 LPI-x
        targetMatch.loserNextMatchId = lpiMatch.id;
        targetMatch.loserNextSlot = 'team2';
        targetMatch.loseToLabel = lpiMatch.label;

        generated.push(lpiMatch);
      }

      playInMatches.push(piMatch);
      generated.push(piMatch);
    }
  }

  // === ISI SISA TIM LANGSUNG KE UPPER ROUND 1 ===
  const reservedSlots = new Set(playInMatches.map((p) => `${p.nextMatchId}:${p.nextSlot}`));
  upperMap[1].forEach((m) => {
    if (!reservedSlots.has(`${m.id}:team1`) && teamIdx < n) {
      const t = ordered[teamIdx++];
      m.team1 = t;
      m.seed1 = t?.seed || teamIdx;
    }
    if (!reservedSlots.has(`${m.id}:team2`) && teamIdx < n) {
      const t = ordered[teamIdx++];
      m.team2 = t;
      m.seed2 = t?.seed || teamIdx;
    }
  });

  return generated;
}

export function calculateStandings(teams, matches) {
  return teams
    .map((team) => {
      let played = 0, wins = 0, losses = 0, scoreFor = 0, scoreAgainst = 0;
      matches.forEach((m) => {
        if (m.bracket === 'group' && (m.team1?.id === team.id || m.team2?.id === team.id)) {
          const isT1 = m.team1?.id === team.id;
          scoreFor += isT1 ? m.score1 : m.score2;
          scoreAgainst += isT1 ? m.score2 : m.score1;
          if (m.winner) {
            played++;
            if (m.winner.id === team.id) wins++;
            else losses++;
          }
        }
      });
      return {
        ...team,
        played,
        wins,
        losses,
        scoreFor,
        scoreAgainst,
        diff: scoreFor - scoreAgainst,
        points: wins * 3,
      };
    })
    .sort((a, b) => b.points - a.points || b.diff - a.diff || b.wins - a.wins);
}