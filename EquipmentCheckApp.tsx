import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface Participant {
  id: number;
  name: string;
  gym: string;
  division: string;
  gender: '남' | '여';
  weightClass: string;
}

interface EquipmentStatus {
  dobok: boolean;
  headGear: boolean;
  chestProtector: boolean;
  handProtector: boolean;
  footProtector: boolean;
  mouthGuard: boolean;
  isVerified: boolean;
}

const EquipmentCheckApp = () => {
  const navigate = useNavigate();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [equipmentData, setEquipmentData] = useState<Record<number, EquipmentStatus>>({});
  const [selectedParticipantId, setSelectedParticipantId] = useState<number | null>(null);

  // Load participants from localStorage (shared with WeighInApp)
  useEffect(() => {
    const savedParticipants = localStorage.getItem('weighInParticipants');
    if (savedParticipants) {
      setParticipants(JSON.parse(savedParticipants));
    }

    const savedEquipment = localStorage.getItem('equipmentCheck');
    if (savedEquipment) {
      setEquipmentData(JSON.parse(savedEquipment));
    }
  }, []);

  const filteredParticipants = useMemo(() => {
    return participants.filter(p => 
      p.name.includes(searchTerm) || p.gym.includes(searchTerm)
    );
  }, [participants, searchTerm]);

  // Gamepad Handling
  const buttonStateRef = useRef({ a: false, up: false, down: false });
  
  useEffect(() => {
    let animationFrameId: number;

    const pollGamepads = () => {
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      if (!gamepads) return;

      for (const gp of gamepads) {
        if (!gp) continue;

        // Button A (Index 0) - Verify All
        if (gp.buttons[0].pressed && !buttonStateRef.current.a) {
          if (selectedParticipantId) {
            verifyAll(selectedParticipantId);
            if (navigator.vibrate) navigator.vibrate(50);
          }
          buttonStateRef.current.a = true;
        } else if (!gp.buttons[0].pressed) {
          buttonStateRef.current.a = false;
        }

        // D-pad Up (Index 12) - Navigate Up
        if (gp.buttons[12].pressed && !buttonStateRef.current.up) {
          navigateList(-1);
          buttonStateRef.current.up = true;
        } else if (!gp.buttons[12].pressed) {
          buttonStateRef.current.up = false;
        }

        // D-pad Down (Index 13) - Navigate Down
        if (gp.buttons[13].pressed && !buttonStateRef.current.down) {
          navigateList(1);
          buttonStateRef.current.down = true;
        } else if (!gp.buttons[13].pressed) {
          buttonStateRef.current.down = false;
        }
      }
      animationFrameId = requestAnimationFrame(pollGamepads);
    };

    animationFrameId = requestAnimationFrame(pollGamepads);
    return () => cancelAnimationFrame(animationFrameId);
  }, [selectedParticipantId, filteredParticipants]);

  const navigateList = (direction: number) => {
    if (filteredParticipants.length === 0) return;
    
    let currentIndex = filteredParticipants.findIndex(p => p.id === selectedParticipantId);
    let nextIndex = currentIndex + direction;
    
    if (currentIndex === -1) {
      nextIndex = direction > 0 ? 0 : filteredParticipants.length - 1;
    } else {
      if (nextIndex < 0) nextIndex = filteredParticipants.length - 1;
      if (nextIndex >= filteredParticipants.length) nextIndex = 0;
    }
    
    const nextParticipant = filteredParticipants[nextIndex];
    setSelectedParticipantId(nextParticipant.id);

    // Scroll into view logic could be added here if needed
    const element = document.getElementById(`participant-${nextParticipant.id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const toggleEquipment = (participantId: number, field: keyof EquipmentStatus) => {
    setEquipmentData(prev => {
      const current = prev[participantId] || {
        dobok: false,
        headGear: false,
        chestProtector: false,
        handProtector: false,
        footProtector: false,
        mouthGuard: false,
        isVerified: false
      };
      
      const updated = { ...current, [field]: !current[field] };
      
      // Auto-verify if all major items are checked
      const { dobok, headGear, chestProtector, handProtector, footProtector } = updated;
      updated.isVerified = dobok && headGear && chestProtector && handProtector && footProtector;

      const newData = { ...prev, [participantId]: updated };
      localStorage.setItem('equipmentCheck', JSON.stringify(newData));
      return newData;
    });
  };

  const verifyAll = (participantId: number) => {
    setEquipmentData(prev => {
      const updated = {
        dobok: true,
        headGear: true,
        chestProtector: true,
        handProtector: true,
        footProtector: true,
        mouthGuard: true,
        isVerified: true
      };
      const newData = { ...prev, [participantId]: updated };
      localStorage.setItem('equipmentCheck', JSON.stringify(newData));
      return newData;
    });
  };

  const styles: Record<string, React.CSSProperties> = {
    container: {
      height: '100vh',
      background: '#0a0a0a',
      color: '#fff',
      fontFamily: '"Inter", sans-serif',
      display: 'flex',
      flexDirection: 'column',
    },
    header: {
      padding: '20px',
      background: '#111',
      borderBottom: '1px solid #333',
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
    },
    title: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      color: '#FFD700',
      margin: 0,
    },
    searchBar: {
      flex: 1,
      padding: '12px 20px',
      borderRadius: '8px',
      border: '1px solid #444',
      background: '#222',
      color: '#fff',
      fontSize: '1rem',
    },
    main: {
      flex: 1,
      display: 'flex',
      overflow: 'hidden',
    },
    listSide: {
      width: '400px',
      borderRight: '1px solid #333',
      overflowY: 'auto',
      background: '#0f0f0f',
    },
    detailSide: {
      flex: 1,
      padding: '40px',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    },
    participantItem: {
      padding: '15px 20px',
      borderBottom: '1px solid #222',
      cursor: 'pointer',
      transition: 'background 0.2s',
    },
    statusBadge: {
      fontSize: '0.7rem',
      padding: '2px 6px',
      borderRadius: '4px',
      marginLeft: '8px',
      textTransform: 'uppercase',
    },
    checkCard: {
      width: '100%',
      maxWidth: '600px',
      background: '#1a1a1a',
      borderRadius: '16px',
      padding: '30px',
      border: '1px solid #333',
      boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    },
    checkItem: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '15px 0',
      borderBottom: '1px solid #333',
    },
    checkbox: {
      width: '24px',
      height: '24px',
      cursor: 'pointer',
      accentColor: '#FFD700',
    },
    verifyBtn: {
      marginTop: '30px',
      width: '100%',
      padding: '15px',
      borderRadius: '8px',
      borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
      background: '#FFD700',
      color: '#000',
      fontWeight: 'bold',
      fontSize: '1.1rem',
      cursor: 'pointer',
      transition: 'transform 0.1s',
    },
    homeBtn: {
      background: '#333',
      borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
      color: '#fff',
      padding: '10px 15px',
      borderRadius: '8px',
      cursor: 'pointer',
    },
    controllerHint: {
      marginTop: '20px',
      color: '#666',
      fontSize: '0.8rem',
      display: 'flex',
      gap: '15px',
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate('/')} style={styles.homeBtn}>🏠</button>
        <h1 style={styles.title}>공인용품 확인 (Equipment Check)</h1>
        <input 
          style={styles.searchBar} 
          placeholder="선수명 또는 소속 검색..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div style={styles.controllerHint}>
          <span>🎮 <span style={{background:'#4caf50', color:'white', padding:'2px 4px', borderRadius:'3px'}}>A</span> 전체확인</span>
          <span>↕️ 선택</span>
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.listSide}>
          {filteredParticipants.map(p => {
            const status = equipmentData[p.id];
            const isVerified = status?.isVerified;
            return (
              <div 
                key={p.id} 
                id={`participant-${p.id}`}
                style={{
                  ...styles.participantItem,
                  background: selectedParticipantId === p.id ? '#222' : 'transparent',
                  borderLeft: selectedParticipantId === p.id ? '4px solid #FFD700' : 'none'
                }}
                onClick={() => setSelectedParticipantId(p.id)}
              >
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                  {p.name}
                  <span style={{
                    ...styles.statusBadge,
                    background: isVerified ? '#4caf50' : '#f44336',
                    color: '#fff'
                  }}>
                    {isVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                <div style={{ color: '#888', fontSize: '0.9rem', marginTop: '4px' }}>{p.gym} | {p.division}</div>
              </div>
            );
          })}
          {filteredParticipants.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
              선수를 찾을 수 없습니다.
            </div>
          )}
        </div>

        <div style={styles.detailSide}>
          {selectedParticipantId ? (
            <div style={styles.checkCard}>
              {(() => {
                const p = participants.find(p => p.id === selectedParticipantId);
                const status = equipmentData[selectedParticipantId] || {
                  dobok: false, headGear: false, chestProtector: false,
                  handProtector: false, footProtector: false, mouthGuard: false, isVerified: false
                };
                
                return (
                  <>
                    <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                      <h2 style={{ margin: 0, fontSize: '2rem' }}>{p?.name}</h2>
                      <p style={{ color: '#aaa', margin: '5px 0' }}>{p?.gym} | {p?.division} | {p?.weightClass}</p>
                    </div>

                    <div style={styles.checkItem}>
                      <span>공인 도복 (Certified Dobok)</span>
                      <input 
                        type="checkbox" 
                        style={styles.checkbox} 
                        checked={status.dobok}
                        onChange={() => toggleEquipment(selectedParticipantId, 'dobok')}
                      />
                    </div>
                    <div style={styles.checkItem}>
                      <span>헤드기어 (Head Protector)</span>
                      <input 
                        type="checkbox" 
                        style={styles.checkbox} 
                        checked={status.headGear}
                        onChange={() => toggleEquipment(selectedParticipantId, 'headGear')}
                      />
                    </div>
                    <div style={styles.checkItem}>
                      <span>호구 (Chest Protector)</span>
                      <input 
                        type="checkbox" 
                        style={styles.checkbox} 
                        checked={status.chestProtector}
                        onChange={() => toggleEquipment(selectedParticipantId, 'chestProtector')}
                      />
                    </div>
                    <div style={styles.checkItem}>
                      <span>낭심/팔/다리 보호대 (Protectors)</span>
                      <input 
                        type="checkbox" 
                        style={styles.checkbox} 
                        checked={status.handProtector}
                        onChange={() => toggleEquipment(selectedParticipantId, 'handProtector')}
                      />
                    </div>
                    <div style={styles.checkItem}>
                      <span>발등 보호대 (Foot Protector)</span>
                      <input 
                        type="checkbox" 
                        style={styles.checkbox} 
                        checked={status.footProtector}
                        onChange={() => toggleEquipment(selectedParticipantId, 'footProtector')}
                      />
                    </div>
                    <div style={styles.checkItem}>
                      <span>마우스피스 (Mouth Guard) - 선택사항</span>
                      <input 
                        type="checkbox" 
                        style={styles.checkbox} 
                        checked={status.mouthGuard}
                        onChange={() => toggleEquipment(selectedParticipantId, 'mouthGuard')}
                      />
                    </div>

                    <button 
                      style={{
                        ...styles.verifyBtn,
                        background: status.isVerified ? '#4caf50' : '#FFD700',
                        color: status.isVerified ? '#fff' : '#000'
                      }}
                      onClick={() => verifyAll(selectedParticipantId)}
                    >
                      {status.isVerified ? '✅ 확인 완료 (Verified)' : '전체 확인 (Verify All)'}
                    </button>
                  </>
                );
              })()}
            </div>
          ) : (
            <div style={{ textAlign: 'center', marginTop: '100px', color: '#444' }}>
              <div style={{ fontSize: '5rem', marginBottom: '20px' }}>🛡️</div>
              <h3>선수를 선택하여 용품 확인을 시작하세요</h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EquipmentCheckApp;
