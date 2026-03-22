import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MobileScoreApp() {
  const navigate = useNavigate();
  const [state, setState] = useState<any>(null);

  useEffect(() => {
    // Poll localStorage for updates from the main scoreboard
    const interval = setInterval(() => {
      const savedState = localStorage.getItem('court_A_state');
      if (savedState) {
        setState(JSON.parse(savedState));
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (deciseconds: number) => {
    if (deciseconds < 600) return (deciseconds / 10).toFixed(1);
    const seconds = Math.ceil(deciseconds / 10);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!state) {
    return (
      <div style={{ ...styles.container, justifyContent: 'center', alignItems: 'center' }}>
        <h2 style={{ color: '#888' }}>진행 중인 경기가 없습니다.</h2>
        <button onClick={() => navigate('/')} style={{ ...styles.backBtn, marginTop: '20px' }}>돌아가기</button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate('/')} style={styles.backBtn}>&larr; 메인</button>
        <h1 style={styles.title}>제 1코트 (A) 실시간 스코어</h1>
      </div>

      <div style={styles.content}>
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
          
          <div style={styles.vs}>VS</div>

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
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#000',
    color: '#fff',
    fontFamily: '"Noto Sans KR", sans-serif',
    display: 'flex',
    flexDirection: 'column'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    padding: '15px',
    backgroundColor: '#111',
    borderBottom: '1px solid #333'
  },
  backBtn: {
    padding: '8px 15px',
    backgroundColor: '#333',
    color: '#fff',
    borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
    borderRadius: '5px',
    marginRight: '15px',
    fontSize: '1rem'
  },
  title: {
    margin: 0,
    fontSize: '1.2rem',
    color: '#FFD700'
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px',
    justifyContent: 'center'
  },
  roundInfo: {
    fontSize: '1.5rem',
    color: '#aaa',
    marginBottom: '10px'
  },
  timer: {
    fontSize: '5rem',
    fontFamily: 'Oswald, monospace',
    fontWeight: 'bold',
    marginBottom: '30px',
    textShadow: '0 0 10px rgba(0,0,0,0.5)'
  },
  scoreBoard: {
    display: 'flex',
    width: '100%',
    maxWidth: '500px',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px'
  },
  redSide: {
    flex: 1,
    backgroundColor: '#400',
    padding: '20px',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    border: '2px solid #f00'
  },
  blueSide: {
    flex: 1,
    backgroundColor: '#003',
    padding: '20px',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    border: '2px solid #00f'
  },
  vs: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#888'
  },
  playerName: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginBottom: '10px'
  },
  score: {
    fontSize: '4rem',
    fontWeight: 'bold',
    fontFamily: 'Oswald, sans-serif'
  },
  penalties: {
    fontSize: '1rem',
    color: '#ccc',
    marginTop: '10px'
  },
  resultBanner: {
    marginTop: '30px',
    width: '100%',
    maxWidth: '500px',
    padding: '15px',
    backgroundColor: '#FFD700',
    color: '#000',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: '1.8rem',
    borderRadius: '10px'
  }
};
