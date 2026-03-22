import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function BarcodeHubApp() {
  const navigate = useNavigate();

  const containerStyle: React.CSSProperties = {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    height: '100vh', overflowY: 'auto', background: '#111', color: 'white', fontFamily: '"Noto Sans KR", sans-serif',
    padding: '40px 20px'
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '30px', maxWidth: '800px', width: '100%', marginTop: '40px'
  };

  const buttonStyle: React.CSSProperties = {
    padding: '50px 20px', fontSize: '1.5rem', fontWeight: 'bold', cursor: 'pointer', borderRadius: '15px', border: '2px solid #444',
    background: 'linear-gradient(145deg, #222, #111)', color: '#fff', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px'
  };

  return (
    <div style={containerStyle}>
      <h1 style={{ fontSize: '2.5rem', color: '#FFD700', margin: 0 }}>선수 바코드 관리</h1>
      <p style={{ color: '#aaa', marginTop: '10px' }}>원하는 작업을 선택하세요.</p>
      
      <div style={gridStyle}>
        <button 
          onClick={() => navigate('/athlete-scanner')} 
          style={buttonStyle}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FFD700'; e.currentTarget.style.transform = 'translateY(-5px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#444'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          <span style={{ fontSize: '4rem' }}>📷</span>
          바코드 체크인 (스캐너)
        </button>
        <button 
          onClick={() => navigate('/barcode-generator')} 
          style={buttonStyle}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FFD700'; e.currentTarget.style.transform = 'translateY(-5px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#444'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          <span style={{ fontSize: '4rem' }}>🖨️</span>
          QR 바코드 생성 (인쇄)
        </button>
      </div>

      <button onClick={() => navigate('/')} style={{ marginTop: '50px', padding: '15px 30px', fontSize: '1.2rem', background: '#333', color: '#fff', 
        borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
        borderRadius: '8px', cursor: 'pointer' }}>
        메인으로 돌아가기
      </button>
    </div>
  );
}
