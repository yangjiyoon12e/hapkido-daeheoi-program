import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Peer } from 'peerjs';

export default function MultiCourtApp() {
  const navigate = useNavigate();
  const [myPeerId, setMyPeerId] = useState<string>('');
  const [courts, setCourts] = useState<Record<string, any>>({});
  const [sosAlerts, setSosAlerts] = useState<Record<string, string>>({});
  const peerRef = useRef<Peer | null>(null);

  useEffect(() => {
    const peer = new Peer();
    
    peer.on('open', (id) => {
      setMyPeerId(id);
    });

    peer.on('connection', (conn) => {
      let connectedCourtName = '';

      conn.on('data', (data: any) => {
        if (data.type === 'court_register') {
          connectedCourtName = data.courtName;
          setCourts(prev => ({
            ...prev,
            [connectedCourtName]: { isConnected: true, state: null, lastUpdate: Date.now() }
          }));
        } else if (data.type === 'court_state') {
          if (connectedCourtName) {
            setCourts(prev => ({
              ...prev,
              [connectedCourtName]: { isConnected: true, state: data.state, lastUpdate: Date.now() }
            }));
          }
        } else if (data.type === 'sos_alert') {
          setSosAlerts(prev => ({ ...prev, [data.courtName]: data.info }));
          // Play sound on dashboard too
          try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(440, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            osc.start();
            osc.stop(audioCtx.currentTime + 1);
          } catch (e) {}
        } else if (data.type === 'sos_clear') {
          setSosAlerts(prev => {
            const newAlerts = { ...prev };
            delete newAlerts[data.courtName];
            return newAlerts;
          });
        }
      });

      conn.on('close', () => {
        if (connectedCourtName) {
          setCourts(prev => {
            const newCourts = { ...prev };
            delete newCourts[connectedCourtName];
            return newCourts;
          });
        }
      });
    });

    peerRef.current = peer;

    // Cleanup stale connections (if a scoreboard closes without firing 'close')
    const interval = setInterval(() => {
      const now = Date.now();
      setCourts(prev => {
        let changed = false;
        const newCourts = { ...prev };
        for (const [name, court] of Object.entries(newCourts) as [string, any][]) {
          if (now - court.lastUpdate > 5000) { // 5 seconds without update = disconnected
            delete newCourts[name];
            changed = true;
          }
        }
        return changed ? newCourts : prev;
      });
    }, 2000);

    return () => {
      clearInterval(interval);
      peer.destroy();
    };
  }, []);

  const formatTime = (deciseconds: number) => {
    if (deciseconds < 600) return (deciseconds / 10).toFixed(1);
    const seconds = Math.ceil(deciseconds / 10);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const renderCourt = (title: string, data: any) => {
    if (!data || !data.state) return null;
    const state = data.state;

    return (
      <div key={title} style={styles.courtCard}>
        <h2 style={styles.courtTitle}>{title}</h2>
        
        <div style={styles.roundInfo}>
          {state.matchResult ? '경기 종료' : `${state.currentRound}회전`}
        </div>
        
        <div style={{ ...styles.timer, color: state.isRunning ? '#0f0' : '#FFD700' }}>
          {formatTime(state.timeLeft)}
        </div>

        <div style={styles.scoreBoard}>
          <div style={styles.redSide}>
            <div style={styles.playerName}>{state.red.name || '홍 선수'}</div>
            <div style={styles.score}>{state.red.score}</div>
            <div style={styles.penalties}>경고 {state.red.kyonggo} | 감점 {state.red.gamjeom}</div>
          </div>
          <div style={styles.blueSide}>
            <div style={styles.playerName}>{state.blue.name || '청 선수'}</div>
            <div style={styles.score}>{state.blue.score}</div>
            <div style={styles.penalties}>경고 {state.blue.kyonggo} | 감점 {state.blue.gamjeom}</div>
          </div>
        </div>
        
        {state.matchResult && (
          <div style={styles.resultBanner}>{state.matchResult}</div>
        )}
      </div>
    );
  };

  const connectedCourtEntries = Object.entries(courts);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>다중코트 통합관제 (Multi-Court Dashboard)</h1>
        <div style={styles.hostCodeBox}>
          <span style={{ color: '#aaa', fontSize: '1rem', marginRight: '10px' }}>메인 컴퓨터 코드:</span>
          <span style={{ color: '#FFD700', fontSize: '1.5rem', fontWeight: 'bold', userSelect: 'all' }}>
            {myPeerId || '생성 중...'}
          </span>
        </div>
        <button onClick={() => navigate('/')} style={styles.backBtn}>메인으로</button>
      </div>

      {connectedCourtEntries.length === 0 ? (
        <div style={styles.emptyState}>
          <h2 style={{ color: '#888' }}>연결된 코트가 없습니다.</h2>
          <p style={{ color: '#555' }}>각 코트의 점수판에서 위 '메인 컴퓨터 코드'를 입력하여 연결해주세요.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {connectedCourtEntries.map(([name, data]) => renderCourt(name, data))}
        </div>
      )}

      {/* SOS ALERT MODAL FOR DASHBOARD */}
      {Object.keys(sosAlerts).length > 0 && (
          <div style={{
              position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
              backgroundColor: 'rgba(255, 0, 0, 0.85)', zIndex: 9999,
              display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
              color: 'white', textAlign: 'center', padding: '20px'
          }}>
              <div style={{ fontSize: '6rem', marginBottom: '20px' }}>🚨</div>
              <h1 style={{ fontSize: '4rem', fontWeight: '900', marginBottom: '10px' }}>통합관제 긴급 상황 (SOS)</h1>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center' }}>
                {Object.entries(sosAlerts).map(([court, info]) => (
                  <div key={court} style={{ background: '#000', padding: '20px', borderRadius: '15px', border: '3px solid #fff' }}>
                    <h2 style={{ fontSize: '2.5rem', color: '#FFD700', marginBottom: '10px' }}>{court}</h2>
                    <p style={{ fontSize: '1.8rem' }}>{info}</p>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: '40px', fontSize: '1.2rem', opacity: 0.8 }}>
                해당 코트의 점수판에서 상황을 확인하고 해제해주세요.
              </p>
          </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#111',
    color: '#fff',
    fontFamily: '"Noto Sans KR", sans-serif',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    borderBottom: '2px solid #333',
    paddingBottom: '10px'
  },
  title: {
    margin: 0,
    color: '#FFD700',
    fontSize: '2rem'
  },
  hostCodeBox: {
    backgroundColor: '#222',
    border: '1px solid #444',
    padding: '10px 20px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center'
  },
  backBtn: {
    padding: '10px 20px',
    backgroundColor: '#333',
    color: '#fff',
    borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)', // 3 columns
    gridTemplateRows: 'repeat(2, 1fr)',    // 2 rows
    gap: '20px',
    flex: 1,
    minHeight: 0 // Allows grid items to shrink if needed
  },
  courtCard: {
    backgroundColor: '#222',
    border: '1px solid #444',
    borderRadius: '10px',
    padding: '15px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '100%'
  },
  courtTitle: {
    margin: '0 0 5px 0',
    fontSize: '1.5rem',
    color: '#fff'
  },
  roundInfo: {
    fontSize: '1rem',
    color: '#aaa',
    marginBottom: '5px'
  },
  timer: {
    fontSize: '3.5rem',
    fontFamily: 'Oswald, monospace',
    fontWeight: 'bold',
    marginBottom: '10px',
    textShadow: '0 0 10px rgba(0,0,0,0.5)',
    lineHeight: 1
  },
  scoreBoard: {
    display: 'flex',
    width: '100%',
    gap: '10px',
    flex: 1
  },
  redSide: {
    flex: 1,
    backgroundColor: '#400',
    padding: '10px',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #f00'
  },
  blueSide: {
    flex: 1,
    backgroundColor: '#003',
    padding: '10px',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #00f'
  },
  playerName: {
    fontSize: '1rem',
    fontWeight: 'bold',
    marginBottom: '5px',
    textAlign: 'center'
  },
  score: {
    fontSize: '3rem',
    fontWeight: 'bold',
    fontFamily: 'Oswald, sans-serif',
    lineHeight: 1
  },
  penalties: {
    fontSize: '0.8rem',
    color: '#ccc',
    marginTop: '5px'
  },
  resultBanner: {
    marginTop: '10px',
    width: '100%',
    padding: '5px',
    backgroundColor: '#FFD700',
    color: '#000',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: '1.2rem',
    borderRadius: '5px'
  }
};
