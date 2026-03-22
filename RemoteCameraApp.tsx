import React, { useEffect, useRef, useState } from 'react';
import { Peer } from 'peerjs';

const RemoteCameraApp = () => {
    const [peerId, setPeerId] = useState('');
    const [targetId, setTargetId] = useState('');
    const [status, setStatus] = useState('초기화 중...');
    const [stream, setStream] = useState<MediaStream | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const peerRef = useRef<Peer | null>(null);

    useEffect(() => {
        // Get target ID from URL if present
        const urlParams = new URLSearchParams(window.location.search);
        const idFromUrl = urlParams.get('host');
        if (idFromUrl) setTargetId(idFromUrl);

        const initCamera = async () => {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'environment' }, 
                    audio: false 
                });
                setStream(mediaStream);
                if (videoRef.current) videoRef.current.srcObject = mediaStream;
                setStatus('카메라 준비 완료. 연결 대기 중...');
            } catch (err) {
                console.error("Camera error:", err);
                setStatus('카메라 접근 실패. 권한을 확인해주세요.');
            }
        };

        initCamera();

        const peer = new Peer();
        peerRef.current = peer;

        peer.on('open', (id) => {
            setPeerId(id);
            setStatus('서버 연결됨. 호스트 아이디를 입력하세요.');
        });

        peer.on('error', (err) => {
            console.error("Peer error:", err);
            setStatus(`오류 발생: ${err.type}`);
        });

        return () => {
            peer.destroy();
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const startStreaming = () => {
        if (!peerRef.current || !stream || !targetId) return;

        setStatus('연결 시도 중...');
        const call = peerRef.current.call(targetId, stream);
        
        call.on('stream', () => {
            // We don't need to handle the remote stream for the camera sender
        });

        call.on('close', () => {
            setStatus('연결 종료됨.');
        });

        call.on('error', (err) => {
            console.error("Call error:", err);
            setStatus('연결 실패.');
        });

        setStatus('중계 중...');
    };

    return (
        <div style={{
            width: '100vw', height: '100vh', backgroundColor: '#000', color: '#fff',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'sans-serif', padding: '20px', boxSizing: 'border-box'
        }}>
            <h2 style={{ margin: '0 0 20px 0' }}>📹 원격 카메라 중계</h2>
            
            <div style={{ 
                width: '100%', maxWidth: '400px', aspectRatio: '16/9', 
                backgroundColor: '#222', borderRadius: '12px', overflow: 'hidden',
                marginBottom: '20px', border: '2px solid #444'
            }}>
                <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
            </div>

            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <p style={{ fontSize: '0.9rem', color: '#aaa', marginBottom: '5px' }}>상태: {status}</p>
                <p style={{ fontSize: '0.8rem', color: '#666' }}>내 ID: {peerId}</p>
            </div>

            {!targetId && (
                <div style={{ marginBottom: '20px', width: '100%', maxWidth: '300px' }}>
                    <input 
                        type="text" 
                        placeholder="호스트 ID 입력" 
                        value={targetId}
                        onChange={(e) => setTargetId(e.target.value)}
                        style={{
                            width: '100%', padding: '12px', borderRadius: '8px', border: 'none',
                            backgroundColor: '#333', color: '#fff', marginBottom: '10px',
                            textAlign: 'center', fontSize: '1rem'
                        }}
                    />
                </div>
            )}

            <button 
                onClick={startStreaming}
                disabled={!stream || !targetId}
                style={{
                    padding: '15px 40px', borderRadius: '30px', border: 'none',
                    backgroundColor: (!stream || !targetId) ? '#444' : '#ff4444',
                    color: '#fff', fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(255, 68, 68, 0.3)'
                }}
            >
                중계 시작하기
            </button>

            <p style={{ marginTop: '30px', fontSize: '0.8rem', color: '#555', textAlign: 'center' }}>
                본 기기의 카메라 영상을 점수판으로 실시간 전송합니다.<br/>
                호스트 ID는 점수판의 '연결 설정'에서 확인하세요.
            </p>
        </div>
    );
};

export default RemoteCameraApp;
