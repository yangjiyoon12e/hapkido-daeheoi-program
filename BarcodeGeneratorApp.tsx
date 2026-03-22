import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'react-qr-code';
import ExcelJS from 'exceljs';
import QRCodeLib from 'qrcode';

interface Participant {
  id: number;
  name: string;
  gym: string;
  division: string;
  gender: '남' | '여';
  weightClass: string;
  status: string;
}

export default function BarcodeGeneratorApp() {
  const navigate = useNavigate();
  const [athletes, setAthletes] = useState<Participant[]>([]);

  useEffect(() => {
    // Load participants from localStorage (same as WeighInApp)
    const savedParticipants = localStorage.getItem('weighInParticipants');
    if (savedParticipants) {
      try {
        const parsed: Participant[] = JSON.parse(savedParticipants);
        setAthletes(parsed);
      } catch (e) {
        console.error("Failed to parse participants", e);
      }
    }
  }, []);

  const exportToExcel = async () => {
    if (athletes.length === 0) {
      alert("내보낼 데이터가 없습니다.");
      return;
    }
    
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('선수 바코드');

      worksheet.columns = [
        { header: 'QR코드(이미지)', key: 'qrImage', width: 15 },
        { header: 'QR코드(ID)', key: 'id', width: 15 },
        { header: '이름', key: 'name', width: 15 },
        { header: '소속', key: 'gym', width: 20 },
        { header: '구분', key: 'division', width: 15 },
        { header: '성별', key: 'gender', width: 10 },
        { header: '체급', key: 'weightClass', width: 15 },
      ];

      // Style headers
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

      for (let i = 0; i < athletes.length; i++) {
        const a = athletes[i];
        const row = worksheet.addRow({
          id: a.id,
          name: a.name,
          gym: a.gym,
          division: a.division,
          gender: a.gender,
          weightClass: a.weightClass
        });
        
        row.height = 80; // Make row tall enough for image
        row.alignment = { vertical: 'middle', horizontal: 'center' };

        // Generate QR code as base64
        const qrDataUrl = await QRCodeLib.toDataURL(a.id.toString(), { width: 100, margin: 1 });
        
        // Add image to workbook
        const imageId = workbook.addImage({
          base64: qrDataUrl,
          extension: 'png',
        });

        // Add image to worksheet
        worksheet.addImage(imageId, {
          tl: { col: 0, row: i + 1 }, // col 0 is A, row 1 is row 2 (0-indexed but header is row 1)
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
      link.setAttribute("download", "선수_바코드_데이터.xlsx");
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
        <h1 style={styles.title}>선수 QR 바코드 생성기 (Barcode Generator)</h1>
        <button onClick={() => navigate('/barcode-hub')} style={styles.backBtn}>뒤로가기</button>
      </div>

      <div style={styles.infoBox}>
        <p>선수들의 AD 카드(출입증)에 부착할 QR 코드를 생성합니다. 인쇄하여 사용하세요. (총 {athletes.length}명)</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={exportToExcel} style={{...styles.printBtn, backgroundColor: '#217346'}}>📊 엑셀 내보내기</button>
          <button onClick={() => window.print()} style={styles.printBtn}>🖨️ 인쇄하기</button>
        </div>
      </div>

      <div style={styles.grid}>
        {athletes.length === 0 ? (
          <div style={{ padding: '20px', color: '#666' }}>
            등록된 선수가 없습니다. 계체 확인 프로그램에서 선수를 먼저 생성해주세요.
          </div>
        ) : (
          athletes.map(athlete => (
            <div key={athlete.id} style={styles.card}>
              <div style={styles.qrContainer}>
                <QRCode value={athlete.id.toString()} size={120} />
              </div>
              <div style={styles.details}>
                <div style={styles.name}>{athlete.name}</div>
                <div style={styles.team}>{athlete.gym}</div>
                <div style={styles.division}>{athlete.division} {athlete.weightClass}</div>
                <div style={styles.id}>ID: {athlete.id}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    height: '100vh',
    overflowY: 'auto',
    backgroundColor: '#f5f5f5',
    color: '#333',
    fontFamily: '"Noto Sans KR", sans-serif',
    padding: '20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    borderBottom: '2px solid #ddd',
    paddingBottom: '10px'
  },
  title: {
    margin: 0,
    color: '#222',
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
  infoBox: {
    backgroundColor: '#fff',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  printBtn: {
    padding: '10px 20px',
    backgroundColor: '#0066cc',
    color: '#fff',
    borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '1.1rem'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px'
  },
  card: {
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '10px',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    pageBreakInside: 'avoid' // For printing
  },
  qrContainer: {
    backgroundColor: '#fff',
    padding: '10px',
    border: '1px solid #eee',
    borderRadius: '8px'
  },
  details: {
    flex: 1
  },
  name: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginBottom: '5px'
  },
  team: {
    fontSize: '1rem',
    color: '#555',
    marginBottom: '2px'
  },
  division: {
    fontSize: '0.9rem',
    color: '#777',
    marginBottom: '10px'
  },
  id: {
    fontSize: '0.8rem',
    color: '#999',
    fontFamily: 'monospace'
  }
};
