import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Launcher() {
  const navigate = useNavigate();

  const containerStyle: React.CSSProperties = {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    height: '100vh', overflowY: 'auto', background: '#000', color: 'white', fontFamily: '"Noto Sans KR", sans-serif',
    padding: '40px 20px'
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gridTemplateRows: 'repeat(2, 1fr)',
    gap: '25px',
    maxWidth: '1200px',
    width: '100%',
    marginTop: '40px'
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%', padding: '40px 20px', fontSize: '1.4rem', fontWeight: 'bold',
    cursor: 'pointer', borderRadius: '15px', border: '2px solid #444',
    background: 'linear-gradient(145deg, #222, #111)', color: '#fff', 
    transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px',
    boxShadow: '0 5px 15px rgba(0,0,0,0.5)'
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.borderColor = '#FFD700';
    e.currentTarget.style.transform = 'translateY(-5px)';
    e.currentTarget.style.boxShadow = '0 10px 25px rgba(255, 215, 0, 0.2)';
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.borderColor = '#444';
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.5)';
  };

  return (
    <div style={containerStyle}>
      <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '3.5rem', margin: '0', color: '#FFD700', fontFamily: 'Oswald', letterSpacing: '2px' }}>HAPKIDO</h1>
          <h2 style={{ fontSize: '2rem', margin: '10px 0', fontWeight: '400', color: '#ccc' }}>통합 경기 운영 시스템</h2>
      </div>
      
      <div style={gridStyle}>
        <button 
          onClick={() => navigate('/weigh-in')} 
          style={buttonStyle} 
          onMouseEnter={handleMouseEnter} 
          onMouseLeave={handleMouseLeave}
        >
          <span style={{ fontSize: '3.5rem' }}>⚖️</span>
          계체 확인 프로그램
        </button>
        
        <button 
          onClick={() => navigate('/scoreboard')} 
          style={buttonStyle} 
          onMouseEnter={handleMouseEnter} 
          onMouseLeave={handleMouseLeave}
        >
          <span style={{ fontSize: '3.5rem' }}>🏆</span>
          점수판 프로그램
        </button>

        <button 
          onClick={() => navigate('/equipment-check')} 
          style={buttonStyle} 
          onMouseEnter={handleMouseEnter} 
          onMouseLeave={handleMouseLeave}
        >
          <span style={{ fontSize: '3.5rem' }}>🛡️</span>
          공인용품 확인 프로그램
        </button>

        <button 
          onClick={() => navigate('/multi-court')} 
          style={buttonStyle} 
          onMouseEnter={handleMouseEnter} 
          onMouseLeave={handleMouseLeave}
        >
          <span style={{ fontSize: '3.5rem' }}>🖥️</span>
          다중코트 통합관제
        </button>

        <button 
          onClick={() => navigate('/barcode-hub')} 
          style={buttonStyle} 
          onMouseEnter={handleMouseEnter} 
          onMouseLeave={handleMouseLeave}
        >
          <span style={{ fontSize: '3.5rem' }}>📷</span>
          선수 바코드 관리
        </button>

        <button 
          onClick={() => navigate('/mobile-score')} 
          style={buttonStyle} 
          onMouseEnter={handleMouseEnter} 
          onMouseLeave={handleMouseLeave}
        >
          <span style={{ fontSize: '3.5rem' }}>📱</span>
          모바일 실시간 스코어
        </button>
      </div>

      <div style={{ marginTop: '50px', color: '#555', fontSize: '0.9rem' }}>
        © 2026 Martial Arts Scoreboard System
      </div>
    </div>
  );
}
