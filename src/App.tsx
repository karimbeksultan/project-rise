import { useCallback, useEffect, useState } from 'react';
import {
  AgentType,
  CareerState,
  CheatSettings,
  Fixture,
  GameSettings,
  MomentOutcome,
  PlayerAttributes,
  SaveSlotMeta,
  ScreenId,
} from './types/game';
import {
  advanceToNextSeason,
  applyGodModeToggle,
  applyMaxAttributesCheat,
  createNewCareer,
  PlayerCreationInput,
  restOrRehab,
  runTrainingSession,
  TrainingResult,
  upgradeAttribute,
} from './engine/careerEngine';
import { finalizeMatch, generateMatchMoments } from './engine/keyMoments';
import { acceptOffer, negotiateOffer, refreshTransferMarket } from './engine/transferEngine';
import { soundEngine } from './engine/audio';
import { AGENT_OPTIONS } from './data/worldData';
import {
  AUTOSAVE_SLOT_ID,
  deleteSaveSlot,
  importCareerJson,
  listSaveSlots,
  loadCareer,
  saveCareer,
} from './storage/saveSystem';
import { Navigation } from './components/Navigation';
import { MainMenu } from './components/Screens/MainMenu';
import { PlayerCreator } from './components/Screens/PlayerCreator';
import { CareerHub } from './components/Screens/CareerHub';
import { KeyMomentsScreen } from './components/Screens/KeyMomentsScreen';
import { MatchResultsScreen } from './components/Screens/MatchResultsScreen';
import { AttributesScreen } from './components/Screens/AttributesScreen';
import { EgoScreen } from './components/Screens/EgoScreen';
import { TrainingScreen } from './components/Screens/TrainingScreen';
import { TransferMarketScreen } from './components/Screens/TransferMarketScreen';
import { LeagueTableScreen } from './components/Screens/LeagueTableScreen';
import {
  AgentScreen,
  AwardsScreen,
  CareerStatsScreen,
  FixturesScreen,
  MatchPrepScreen,
  NewsScreen,
  PlayerProfileScreen,
  RivalsScreen,
} from './components/Screens/SecondaryScreens';
import { SaveLoadScreen, SettingsScreen } from './components/Screens/SystemScreens';

function cloneState(s: CareerState): CareerState {
  return structuredClone(s);
}

export function App() {
  const [screen, setScreen] = useState<ScreenId>('main_menu');
  const [career, setCareer] = useState<CareerState | null>(null);
  const [slots, setSlots] = useState<SaveSlotMeta[]>([]);
  const [lastTraining, setLastTraining] = useState<TrainingResult | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const refreshSlots = useCallback(async () => {
    const list = await listSaveSlots();
    setSlots(list);
  }, []);

  useEffect(() => {
    refreshSlots();
  }, [refreshSlots]);

  useEffect(() => {
    if (career) soundEngine.enabled = career.settings.soundEnabled;
  }, [career]);

  const persistAutosave = useCallback(async (state: CareerState) => {
    await saveCareer(AUTOSAVE_SLOT_ID, state, true);
    refreshSlots();
  }, [refreshSlots]);

  const commitCareer = useCallback((next: CareerState, autosave = false) => {
    setCareer(next);
    if (autosave) void persistAutosave(next);
  }, [persistAutosave]);

  const getNextFixture = (state: CareerState | null): Fixture | null => {
    if (!state) return null;
    const clubFixtures = state.fixtures
      .filter((f) => !f.played && (f.homeClubId === state.clubId || f.awayClubId === state.clubId))
      .sort((a, b) => a.matchday - b.matchday);
    return clubFixtures[0] ?? null;
  };

  const handleCreateCareer = (input: PlayerCreationInput) => {
    const fresh = createNewCareer(input);
    commitCareer(fresh, true);
    setScreen('hub');
    soundEngine.playWhistle();
    showToast(`Welcome to ${fresh.clubs.find((c) => c.id === fresh.clubId)?.name}!`);
  };

  const handleContinue = async () => {
    if (career) {
      setScreen('hub');
      return;
    }
    const target = slots[0]?.slotId ?? AUTOSAVE_SLOT_ID;
    const loaded = await loadCareer(target);
    if (loaded) {
      setCareer(loaded);
      setScreen('hub');
      showToast('Career loaded!');
    } else {
      showToast('No valid save found.');
    }
  };

  const handleStartMatch = () => {
    if (!career) return;
    const fixture = getNextFixture(career);
    if (!fixture || career.player.injury) return;
    const next = cloneState(career);
    const pClub = next.clubs.find((c) => c.id === next.clubId)!;
    const isHome = fixture.homeClubId === pClub.id;
    const opp = next.clubs.find((c) => c.id === (isHome ? fixture.awayClubId : fixture.homeClubId))!;
    const moments = generateMatchMoments(fixture, pClub, opp, isHome, next.settings.difficulty);
    next.pendingMatch = {
      fixtureId: fixture.id,
      moments,
      playerIsHome: isHome,
      opponentClubId: opp.id,
    };
    setCareer(next);
    setScreen('gameplay');
  };

  const handleCompleteMatch = (outcomes: MomentOutcome[]) => {
    if (!career || !career.pendingMatch) return;
    const next = cloneState(career);
    finalizeMatch(next, next.pendingMatch!.fixtureId, outcomes);
    commitCareer(next, true);
    setScreen('match_results');
  };

  const handleAdvanceSeason = () => {
    if (!career) return;
    const next = cloneState(career);
    const res = advanceToNextSeason(next);
    commitCareer(next, true);
    if (res.retired) {
      setScreen('awards');
      showToast(`Career Retired! Legacy: ${next.legacyTitle}`);
    } else {
      showToast(`Season ${next.seasonNumber} Started! ${res.trophiesWon.length + res.awardsWon.length} honors won.`);
    }
  };

  const nextFixture = getNextFixture(career);

  // Full-screen routes
  if (screen === 'main_menu') {
    return (
      <>
        <MainMenu
          latestSave={slots[0] ?? null}
          onContinue={handleContinue}
          onNewCareer={() => setScreen('player_creator')}
          onOpenSaves={() => setScreen('saves')}
        />
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  if (screen === 'player_creator') {
    return <PlayerCreator onBack={() => setScreen('main_menu')} onCreate={handleCreateCareer} />;
  }

  if (screen === 'saves' && !career) {
    return (
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px' }}>
        <SaveLoadScreen
          slots={slots}
          currentCareer={null}
          onBack={() => setScreen('main_menu')}
          onSaveSlot={() => {}}
          onLoadSlot={async (slotId) => {
            const loaded = await loadCareer(slotId);
            if (loaded) {
              setCareer(loaded);
              setScreen('hub');
              showToast('Save loaded!');
            }
          }}
          onDeleteSlot={async (slotId) => {
            await deleteSaveSlot(slotId);
            refreshSlots();
          }}
          onImportJson={async (raw) => {
            const imported = importCareerJson(raw);
            if (imported) {
              await saveCareer(`import_${Date.now()}`, imported, false);
              refreshSlots();
              setCareer(imported);
              setScreen('hub');
              showToast('Save imported!');
            } else {
              showToast('Invalid save file.');
            }
          }}
        />
        {toast && <div className="toast">{toast}</div>}
      </div>
    );
  }

  if (!career) {
    setScreen('main_menu');
    return null;
  }

  if (screen === 'gameplay' && career.pendingMatch) {
    const pClub = career.clubs.find((c) => c.id === career.clubId)!;
    const oppClub = career.clubs.find((c) => c.id === career.pendingMatch!.opponentClubId)!;
    return (
      <KeyMomentsScreen
        career={career}
        moments={career.pendingMatch.moments}
        playerClubName={pClub.name}
        oppClubName={oppClub.name}
        onCompleteMatch={handleCompleteMatch}
        onQuitToHub={() => setScreen('hub')}
      />
    );
  }

  const playerClub = career.clubs.find((c) => c.id === career.clubId)!;

  return (
    <div className="app-shell">
      <Navigation
        career={career}
        activeScreen={screen}
        onNavigate={(s) => {
          soundEngine.playClick();
          setScreen(s);
        }}
        onMainMenu={() => setScreen('main_menu')}
      />
      <main className="main-content">
        {screen === 'hub' && (
          <CareerHub
            career={career}
            nextFixture={nextFixture}
            onNavigate={setScreen}
            onStartMatch={handleStartMatch}
            onAdvanceSeason={handleAdvanceSeason}
          />
        )}
        {screen === 'profile' && <PlayerProfileScreen career={career} />}
        {screen === 'match_prep' && (
          <MatchPrepScreen career={career} fixture={nextFixture} onStartMatch={handleStartMatch} />
        )}
        {screen === 'match_results' && career.lastMatchResult && (
          <MatchResultsScreen
            result={career.lastMatchResult}
            playerClubName={playerClub.name}
            onContinue={() => setScreen('hub')}
          />
        )}
        {screen === 'attributes' && (
          <AttributesScreen
            career={career}
            onUpgradeAttr={(key: keyof PlayerAttributes) => {
              const next = cloneState(career);
              const res = upgradeAttribute(next, key);
              if (res.ok) {
                commitCareer(next, true);
                soundEngine.playClick();
              } else {
                showToast(res.message);
              }
            }}
          />
        )}
        {screen === 'ego' && (
          <EgoScreen
            career={career}
            onEquip={(abId) => {
              const next = cloneState(career);
              next.player.equippedAbilityId = abId;
              commitCareer(next, true);
              showToast('Ability equipped!');
            }}
            onUpgrade={(abId) => {
              const next = cloneState(career);
              const u = next.player.unlockedAbilities.find((x) => x.id === abId);
              if (u && (next.settings.cheats.unlimitedSkillPoints || next.player.skillPoints >= 2)) {
                if (!next.settings.cheats.unlimitedSkillPoints) next.player.skillPoints -= 2;
                u.level += 1;
                commitCareer(next, true);
                showToast(`Upgraded to Level ${u.level}!`);
              }
            }}
            onToggleGodMode={(enabled) => {
              const next = cloneState(career);
              applyGodModeToggle(next, enabled);
              commitCareer(next, true);
              showToast(enabled ? 'GOD MODE ACTIVATED!' : 'God Mode disabled.');
            }}
          />
        )}
        {screen === 'training' && (
          <TrainingScreen
            career={career}
            lastResult={lastTraining}
            onTrain={(drillId) => {
              const next = cloneState(career);
              const res = runTrainingSession(next, drillId);
              setLastTraining(res);
              commitCareer(next, true);
              showToast(`Trained ${res.focus}! +${res.xpEarned} XP`);
            }}
            onRest={() => {
              const next = cloneState(career);
              const msg = restOrRehab(next);
              commitCareer(next, true);
              showToast(msg);
            }}
          />
        )}
        {screen === 'league_table' && <LeagueTableScreen career={career} />}
        {screen === 'fixtures' && <FixturesScreen career={career} />}
        {screen === 'transfers' && (
          <TransferMarketScreen
            career={career}
            onAcceptOffer={(id) => {
              const next = cloneState(career);
              const res = acceptOffer(next, id);
              commitCareer(next, true);
              showToast(res.message);
            }}
            onRejectOffer={(id) => {
              const next = cloneState(career);
              next.offers = next.offers.filter((o) => o.id !== id);
              commitCareer(next, true);
              showToast('Offer rejected.');
            }}
            onNegotiate={(id, terms) => {
              const next = cloneState(career);
              const res = negotiateOffer(next, id, terms);
              commitCareer(next, true);
              showToast(res.message);
            }}
            onRequestTransfer={() => {
              const next = cloneState(career);
              next.player.managerTrust = Math.max(10, next.player.managerTrust - 8);
              next.transferWindow = next.transferWindow === 'closed' ? 'winter' : next.transferWindow;
              refreshTransferMarket(next);
              commitCareer(next, true);
              showToast('Transfer request submitted! Scouts notified.');
            }}
            onRefreshMarket={() => {
              const next = cloneState(career);
              refreshTransferMarket(next);
              commitCareer(next, true);
              showToast('Transfer radar updated.');
            }}
          />
        )}
        {screen === 'agent' && (
          <AgentScreen
            career={career}
            onChangeAgent={(type: AgentType) => {
              const next = cloneState(career);
              const opt = AGENT_OPTIONS.find((a) => a.type === type)!;
              next.agent = {
                name: opt.name,
                type: opt.type,
                trust: 60,
                commissionPct: opt.fee,
                negotiationSkill: opt.skill,
                lastAdvice: `Happy to represent you. Let’s build your legacy.`,
              };
              commitCareer(next, true);
              showToast(`Hired ${opt.name} (${opt.type})!`);
            }}
          />
        )}
        {screen === 'news' && <NewsScreen career={career} />}
        {screen === 'rivals' && <RivalsScreen career={career} />}
        {screen === 'awards' && <AwardsScreen career={career} />}
        {screen === 'stats' && <CareerStatsScreen career={career} />}
        {screen === 'settings' && (
          <SettingsScreen
            career={career}
            onUpdateSettings={(patch: Partial<GameSettings>) => {
              const next = cloneState(career);
              next.settings = { ...next.settings, ...patch };
              commitCareer(next, true);
            }}
            onToggleCheat={(key: keyof CheatSettings, val: boolean) => {
              const next = cloneState(career);
              if (key === 'godMode') applyGodModeToggle(next, val);
              else next.settings.cheats[key] = val;
              if (key === 'maxReputation' && val) next.player.reputation = 99;
              commitCareer(next, true);
              showToast(`${key} ${val ? 'enabled' : 'disabled'}.`);
            }}
            onApplyMaxAttrs={() => {
              const next = cloneState(career);
              applyMaxAttributesCheat(next);
              commitCareer(next, true);
              showToast('All attributes maxed to 99!');
            }}
          />
        )}
        {screen === 'saves' && (
          <SaveLoadScreen
            slots={slots}
            currentCareer={career}
            onSaveSlot={async (slotId) => {
              await saveCareer(slotId, career, false);
              refreshSlots();
              showToast('Saved to slot!');
            }}
            onLoadSlot={async (slotId) => {
              const loaded = await loadCareer(slotId);
              if (loaded) {
                setCareer(loaded);
                setScreen('hub');
                showToast('Loaded career!');
              }
            }}
            onDeleteSlot={async (slotId) => {
              await deleteSaveSlot(slotId);
              refreshSlots();
              showToast('Save deleted.');
            }}
            onImportJson={async (raw) => {
              const imported = importCareerJson(raw);
              if (imported) {
                await saveCareer(`import_${Date.now()}`, imported, false);
                refreshSlots();
                setCareer(imported);
                setScreen('hub');
                showToast('Imported save!');
              } else {
                showToast('Invalid save JSON.');
              }
            }}
          />
        )}
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
