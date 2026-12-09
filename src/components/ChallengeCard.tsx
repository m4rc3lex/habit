import { CheckCircle2, Flame, Gem } from 'lucide-react';
import { Bar } from './Common';
import { useGame } from '../store/store';
import { challengeFor, challengeProgress } from '../game/challenge';
import { today } from '../utils/date';

export function DailyChallengeCard() {
  const settings = useGame((s) => s.settings);
  const profile = useGame((s) => s.profile);
  const tasks = useGame((s) => s.tasks);
  const history = useGame((s) => s.history);
  const logs = useGame((s) => s.logs);
  const gym = useGame((s) => s.gym);
  const claimChallenge = useGame((s) => s.claimChallenge);
  const state = { ...useGame.getState(), tasks, history, logs, gym };
  const date = today(settings.cronHour);
  const challenge = challengeFor(date);
  const progress = challengeProgress(state, date);
  const claimed = profile.challengeClaimed === date;
  const ready = progress >= challenge.target;

  return (
    <div className="challenge-card">
      <div className="challenge-icon">{challenge.icon}</div>
      <div className="challenge-main">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="challenge-kicker">Desafío diario</div>
            <strong>{challenge.title}</strong>
          </div>
          <span className="tag" style={{ color: claimed ? 'var(--success)' : undefined }}>
            {claimed ? '✔ Completado hoy' : `${progress}/${challenge.target}`}
          </span>
        </div>
        <div className="muted" style={{ marginTop: 4 }}>{challenge.description}</div>
        <div style={{ marginTop: 9 }}>
          <Bar value={claimed ? challenge.target : progress} max={challenge.target} color={claimed ? 'var(--success)' : 'var(--accent-2)'} />
        </div>
      </div>
      <div className="challenge-reward">
        <div className="row" style={{ gap: 6 }}><span className="price">🪙 {challenge.rewardGold}</span><span className="muted">+{challenge.rewardXp} XP</span>{challenge.rewardGem > 0 && <span className="muted"><Gem size={11} /> {challenge.rewardGem}</span>}</div>
        <div className="row" style={{ gap: 6, marginTop: 6 }}>
          <span className="muted"><Flame size={11} /> {profile.challengeStreak} días</span>
          <button className="btn small primary" disabled={claimed || !ready}
            onClick={() => claimChallenge()}>
            {claimed ? <CheckCircle2 size={13} /> : null} {claimed ? 'Cobrado' : ready ? 'Reclamar' : 'En curso'}
          </button>
        </div>
      </div>
    </div>
  );
}
