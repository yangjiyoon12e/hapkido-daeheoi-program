import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import ExcelJS from 'exceljs';
import QRCodeLib from 'qrcode';

type LogEntry = {
  id: string;
  time: string;
  athleteName: string;
  status: 'success' | 'error';
  message: string;
};

interface Participant {
  id: number;
  name: string;
  gym: string;
  division: string;
  gender: '남' | '여';
  weightClass: string;
  status: string;
}

export default function AthleteScannerApp() {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [scanMethod, setScanMethod] = useState<'camera' | 'manual'>('camera');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [athletes, setAthletes] = useState<Record<string, Participant>>({});
  const [lastScannedName, setLastScannedName] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  
  const athletesRef = useRef<Record<string, Participant>>({});
  const lastScanRef = useRef<{ id: string, time: number }>({ id: '', time: 0 });
  const lastProcessedIdRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    athletesRef.current = athletes;
  }, [athletes]);

  useEffect(() => {
    athletesRef.current = athletes;
  }, [athletes]);

  useEffect(() => {
    // Load participants from localStorage (same as WeighInApp)
    const loadParticipants = () => {
      const savedParticipants = localStorage.getItem('weighInParticipants');
      if (savedParticipants) {
        try {
          const parsed: Participant[] = JSON.parse(savedParticipants);
          const athleteMap: Record<string, Participant> = {};
          parsed.forEach(p => {
            athleteMap[p.id.toString()] = p;
          });
          setAthletes(athleteMap);
        } catch (e) {
          console.error("Failed to parse participants", e);
        }
      }
    };

    loadParticipants();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'weighInParticipants') {
        loadParticipants();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    if (scanMethod === 'manual' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [scanMethod]);

  useEffect(() => {
    let isMounted = true;
    let html5QrCode: Html5Qrcode | null = null;
    let startPromise: Promise<any> | null = null;

    if (scanMethod === 'camera') {
      setCameraError(null);
      
      const startScanner = async () => {
        // Wait a bit longer for DOM to be fully ready and stable
        await new Promise(resolve => setTimeout(resolve, 200));
        if (!isMounted) return;
        
        const container = document.getElementById('reader');
        if (!container) return;

        // Clean up any existing instance just in case
        if (scannerRef.current) {
          try {
            if (scannerRef.current.getState() === 2) {
              await scannerRef.current.stop();
            }
          } catch (e) {
            console.warn("Pre-cleanup failed", e);
          }
        }

        html5QrCode = new Html5Qrcode("reader");
        scannerRef.current = html5QrCode;

        try {
          startPromise = html5QrCode.start(
            { facingMode: facingMode },
            {
              fps: 15, // Slightly higher FPS for smoother scanning
              qrbox: { width: 250, height: 250 }
            },
            (decodedText) => {
              // Use a throttle to prevent multiple scans of the same ID rapidly
              const nowTime = Date.now();
              // If it's the same ID, ignore it for 30 seconds. If it's a different ID, allow it immediately.
              if (lastScanRef.current.id === decodedText && nowTime - lastScanRef.current.time < 30000) {
                return;
              }
              lastScanRef.current = { id: decodedText, time: nowTime };

              // Trigger visual feedback
              setFlash(true);
              setTimeout(() => setFlash(false), 300);
              
              handleScan(decodedText);
            },
            (error) => {
              // Ignore scan errors (happens constantly when no QR is in view)
            }
          );
          
          await startPromise;
          
          // If unmounted while starting, the cleanup function will handle stopping it
        } catch (err) {
          if (isMounted) {
            console.error("Failed to start scanner", err);
            setCameraError("카메라 접근 권한이 거부되었거나 카메라를 찾을 수 없습니다. 브라우저 설정에서 카메라 권한을 허용해주세요.");
          }
        }
      };

      startScanner();
      
      return () => {
        isMounted = false;
        if (html5QrCode) {
          const stopAndClear = async () => {
            try {
              // Wait for start to finish before trying to stop
              if (startPromise) {
                try { await startPromise; } catch (e) {}
              }
              
              if (html5QrCode && html5QrCode.isScanning) {
                await html5QrCode.stop();
              }
              
              try { html5QrCode?.clear(); } catch (e) {}
            } catch (e) {
              console.warn("Error during scanner cleanup", e);
            }
          };
          
          stopAndClear();
        }
      };
    }
  }, [scanMethod, facingMode]); // athletes 의존성 제거하여 불필요한 재시작 방지

  const playBeep = (type: 'success' | 'error') => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      
      // Resume if suspended (browser policy)
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.warn("Audio play failed", e);
    }
  };

  const handleScan = (id: string) => {
    const trimmedId = id.trim();
    if (!trimmedId) return;

    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    
    // Use athletesRef to get latest data without functional update side-effects
    const athlete = athletesRef.current[trimmedId];
    
    if (athlete) {
      // Save to scanned list
      let isDuplicate = false;
      try {
        const scannedStr = localStorage.getItem('scannedAthleteIds') || '[]';
        const scannedList = JSON.parse(scannedStr);
        if (scannedList.includes(athlete.id)) {
          isDuplicate = true;
        } else {
          scannedList.push(athlete.id);
          localStorage.setItem('scannedAthleteIds', JSON.stringify(scannedList));
        }
      } catch (e) {
        console.error("Failed to save scanned ID", e);
      }

      if (isDuplicate) {
        // If it's a duplicate and it's the same ID as the last one processed, ignore silently
        if (lastProcessedIdRef.current === trimmedId) return;
        
        playBeep('error');
        setLastScannedName(`[중복] ${athlete.name}`);
        setLogs(prev => {
          const newLogs = [{
            id: trimmedId,
            time: timeString,
            athleteName: athlete.name,
            status: 'error' as const,
            message: '이미 체크인(스캔) 완료된 바코드입니다.'
          }, ...prev];
          localStorage.setItem('scannerLogs', JSON.stringify(newLogs));
          return newLogs;
        });
      } else {
        playBeep('success');
        setLastScannedName(athlete.name);
        setLogs(prev => {
          const newLogs = [{
            id: trimmedId,
            time: timeString,
            athleteName: athlete.name,
            status: 'success' as const,
            message: `${athlete.gym} / ${athlete.division} ${athlete.weightClass} - 출전 대기 완료`
          }, ...prev];
          localStorage.setItem('scannerLogs', JSON.stringify(newLogs));
          return newLogs;
        });
      }
      
      lastProcessedIdRef.current = trimmedId;
    } else {
      if (lastProcessedIdRef.current === trimmedId) return;
      
      playBeep('error');
      setLastScannedName('알 수 없음');
      lastProcessedIdRef.current = trimmedId;
      setLogs(prev => {
        const newLogs = [{
          id: trimmedId,
          time: timeString,
          athleteName: '알 수 없음',
          status: 'error' as const,
          message: '등록되지 않은 선수 ID입니다.'
        }, ...prev];
        localStorage.setItem('scannerLogs', JSON.stringify(newLogs));
        return newLogs;
      });
    }
  };

  useEffect(() => {
    // Load existing logs on mount
    const loadLogs = () => {
      const savedLogs = localStorage.getItem('scannerLogs');
      if (savedLogs) {
        try {
          setLogs(JSON.parse(savedLogs));
        } catch (e) {
          console.error("Failed to parse logs", e);
        }
      } else {
        setLogs([]);
      }
    };

    loadLogs();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'scannerLogs') {
        loadLogs();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScan(inputValue);
    setInputValue('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const exportLogsToCSV = async () => {
    if (logs.length === 0) {
      alert("내보낼 스캔 기록이 없습니다.");
      return;
    }
    
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('스캔 기록');

      worksheet.columns = [
        { header: '시간', key: 'time', width: 15 },
        { header: 'QR코드(이미지)', key: 'qrImage', width: 15 },
        { header: 'QR코드(ID)', key: 'id', width: 15 },
        { header: '선수명', key: 'athleteName', width: 15 },
        { header: '상태', key: 'status', width: 10 },
        { header: '메시지', key: 'message', width: 40 },
      ];

      // Style headers
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

      for (let i = 0; i < logs.length; i++) {
        const log = logs[i];
        const row = worksheet.addRow({
          time: log.time,
          id: log.id,
          athleteName: log.athleteName,
          status: log.status === 'success' ? '성공' : '실패',
          message: log.message
        });
        
        row.height = 80; // Make row tall enough for image
        row.alignment = { vertical: 'middle', horizontal: 'center' };

        // Generate QR code as base64
        const qrDataUrl = await QRCodeLib.toDataURL(log.id.toString(), { width: 100, margin: 1 });
        
        // Add image to workbook
        const imageId = workbook.addImage({
          base64: qrDataUrl,
          extension: 'png',
        });

        // Add image to worksheet
        worksheet.addImage(imageId, {
          tl: { col: 1, row: i + 1 }, // col 1 is B, row 1 is row 2 (0-indexed but header is row 1)
          ext: { width: 80, height: 80 },
          editAs: 'oneCell'
        });
      }

      // Generate Excel file
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "바코드_스캔_기록.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to export to Excel", error);
      alert("엑셀 내보내기 중 오류가 발생했습니다.");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>선수 바코드 체크인 (Athlete Scanner)</h1>
        <button onClick={() => navigate('/barcode-hub')} style={styles.backBtn}>뒤로가기</button>
      </div>

      <div style={styles.content}>
        <div style={styles.leftPanel}>
          <div style={styles.scanBox}>
            <div style={styles.tabContainer}>
              <button 
                onClick={() => setScanMethod('camera')} 
                style={{...styles.tabBtn, ...(scanMethod === 'camera' ? styles.activeTab : {})}}
              >
                📷 태블릿 카메라 스캔
              </button>
              <button 
                onClick={() => setScanMethod('manual')} 
                style={{...styles.tabBtn, ...(scanMethod === 'manual' ? styles.activeTab : {})}}
              >
                ⌨️ 수동 입력 / USB 스캐너
              </button>
            </div>

            {scanMethod === 'camera' ? (
              <div style={styles.cameraContainer}>
                {cameraError ? (
                  <div style={{ color: '#ff4444', padding: '20px', textAlign: 'center', background: '#330000', borderRadius: '8px', border: '1px solid #ff0000' }}>
                    <p style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '10px' }}>⚠️ 카메라 오류</p>
                    <p>{cameraError}</p>
                    <button 
                      onClick={() => setScanMethod('manual')} 
                      style={{ marginTop: '15px', padding: '10px 20px', background: '#444', color: '#fff', 
                        borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
                        borderRadius: '5px', cursor: 'pointer' }}
                    >
                      수동 입력으로 전환
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', maxWidth: '500px', marginBottom: '10px' }}>
                      <button 
                        onClick={() => setFacingMode(prev => prev === 'environment' ? 'user' : 'environment')}
                        style={{ padding: '8px 15px', backgroundColor: '#444', color: '#fff', 
                          borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
                          borderRadius: '5px', cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        🔄 {facingMode === 'environment' ? '전면 카메라로 전환' : '후면 카메라로 전환'}
                      </button>
                    </div>
                    <div style={{ position: 'relative', width: '100%', maxWidth: '500px', margin: '0 auto' }}>
                      <div id="reader" style={{ 
                        width: '100%', 
                        minHeight: '300px', 
                        backgroundColor: '#1a1a1a',
                        overflow: 'hidden', 
                        borderRadius: '8px',
                        border: '1px solid #333'
                      }}></div>
                      {flash && (
                        <div style={{
                          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                          backgroundColor: 'rgba(255, 255, 255, 0.4)', zIndex: 10,
                          borderRadius: '8px', pointerEvents: 'none'
                        }} />
                      )}
                      {lastScannedName && (
                        <div style={{
                          position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)',
                          backgroundColor: 'rgba(0,0,0,0.7)', color: '#FFD700', padding: '5px 15px',
                          borderRadius: '20px', fontSize: '1.2rem', fontWeight: 'bold', zIndex: 11
                        }}>
                          {lastScannedName}
                        </div>
                      )}
                    </div>
                    <p style={{ color: '#aaa', marginTop: '15px' }}>선수의 QR 코드를 카메라에 비춰주세요.</p>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handleManualSubmit} style={styles.inputForm}>
                <p style={{ color: '#aaa', marginBottom: '15px' }}>USB 바코드 스캐너로 스캔하거나 ID를 직접 입력하세요.</p>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="선수 ID 스캔 또는 입력..."
                  style={styles.input}
                  autoFocus
                />
                <button type="submit" style={styles.submitBtn}>확인</button>
              </form>
            )}
          </div>
        </div>

        <div style={styles.rightPanel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #444', paddingBottom: '10px', flexShrink: 0 }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#FFD700' }}>체크인 기록 (전체)</h2>
            <button onClick={exportLogsToCSV} style={{ padding: '8px 15px', backgroundColor: '#217346', color: '#fff', 
              borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
              borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              📊 엑셀 내보내기
            </button>
          </div>
          <div style={styles.logContainer}>
            {logs.length === 0 ? (
              <div style={styles.emptyLog}>스캔 기록이 없습니다.</div>
            ) : (
              logs.map((log, index) => (
                <div key={index} style={{
                  ...styles.logItem,
                  borderLeft: `5px solid ${log.status === 'success' ? '#0f0' : '#f00'}`
                }}>
                  <div style={styles.logTime}>{log.time}</div>
                  <div style={styles.logDetails}>
                    <div style={{...styles.logName, color: log.status === 'success' ? '#fff' : '#f88'}}>
                      {log.athleteName} <span style={styles.logId}>({log.id})</span>
                    </div>
                    <div style={styles.logMessage}>{log.message}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    height: '100vh',
    overflow: 'hidden',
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
    paddingBottom: '10px',
    flexShrink: 0
  },
  title: {
    margin: 0,
    color: '#FFD700',
    fontSize: '2rem'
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
  content: {
    display: 'flex',
    gap: '20px',
    flex: 1,
    minHeight: 0
  },
  leftPanel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto'
  },
  rightPanel: {
    flex: 1,
    backgroundColor: '#222',
    border: '1px solid #444',
    borderRadius: '10px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
  },
  scanBox: {
    backgroundColor: '#222',
    border: '1px solid #444',
    borderRadius: '10px',
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 'min-content'
  },
  tabContainer: {
    display: 'flex',
    width: '100%',
    marginBottom: '30px',
    borderBottom: '1px solid #444',
    flexShrink: 0
  },
  tabBtn: {
    flex: 1,
    padding: '15px',
    backgroundColor: 'transparent',
    borderTop: 'none',
    borderLeft: 'none',
    borderRight: 'none',
    borderBottom: 'none',
    color: '#888',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  activeTab: {
    color: '#FFD700',
    borderBottom: '3px solid #FFD700'
  },
  cameraContainer: {
    width: '100%',
    textAlign: 'center',
    backgroundColor: '#000',
    padding: '20px',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  inputForm: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: '500px',
    alignItems: 'center'
  },
  input: {
    width: '100%',
    padding: '20px',
    fontSize: '2rem',
    textAlign: 'center',
    backgroundColor: '#000',
    color: '#0f0',
    border: '2px solid #555',
    borderRadius: '10px',
    marginBottom: '20px',
    fontFamily: 'monospace'
  },
  submitBtn: {
    padding: '15px 40px',
    fontSize: '1.5rem',
    backgroundColor: '#FFD700',
    color: '#000',
    borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  logTitle: {
    margin: '0 0 15px 0',
    fontSize: '1.5rem',
    color: '#FFD700',
    borderBottom: '1px solid #444',
    paddingBottom: '10px',
    flexShrink: 0
  },
  logContainer: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  emptyLog: {
    color: '#666',
    textAlign: 'center',
    marginTop: '50px',
    fontSize: '1.2rem'
  },
  logItem: {
    backgroundColor: '#333',
    padding: '15px',
    borderRadius: '5px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    flexShrink: 0
  },
  logTime: {
    color: '#aaa',
    fontSize: '0.9rem',
    minWidth: '70px'
  },
  logDetails: {
    flex: 1
  },
  logName: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    marginBottom: '5px'
  },
  logId: {
    fontSize: '0.9rem',
    color: '#888',
    fontWeight: 'normal'
  },
  logMessage: {
    color: '#ccc',
    fontSize: '0.95rem'
  }
};
