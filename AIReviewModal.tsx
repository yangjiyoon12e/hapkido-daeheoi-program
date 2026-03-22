import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";

interface AIReviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApplyScore: (team: 'red' | 'blue', points: number) => void;
    addLog: (message: string) => void;
    initialVideoUrl?: string | null;
}

const AIReviewModal: React.FC<AIReviewModalProps> = ({ isOpen, onClose, onApplyScore, addLog, initialVideoUrl }) => {
    const [videoFile, setVideoFile] = useState<File | Blob | null>(null);
    const [videoPreview, setVideoPreview] = useState<string | null>(initialVideoUrl || null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiResult, setAiResult] = useState<{ winner: 'red' | 'blue' | 'none', points: number } | null>(null);
    const [userJudgment, setUserJudgment] = useState<{ team: 'red' | 'blue' | 'none', points: number }>({ team: 'none', points: 0 });
    const [error, setError] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Update preview if initialVideoUrl changes
    React.useEffect(() => {
        if (initialVideoUrl) {
            setVideoPreview(initialVideoUrl);
            // We don't have the file object yet, but we can fetch it if needed
            // For now, we'll just use the URL for preview
        }
    }, [initialVideoUrl]);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setVideoFile(file);
            setVideoPreview(URL.createObjectURL(file));
            setAiResult(null);
            setError(null);
        }
    };

    const analyzeVideo = async () => {
        let fileToAnalyze = videoFile;

        if (!fileToAnalyze && initialVideoUrl) {
            // If we have a URL but no file object, fetch the blob
            try {
                const response = await fetch(initialVideoUrl);
                fileToAnalyze = await response.blob();
            } catch (err) {
                setError("영상을 가져오는 중 오류가 발생했습니다.");
                return;
            }
        }

        if (!fileToAnalyze) {
            setError("영상을 먼저 업로드하거나 선택해주세요.");
            return;
        }

        if (userJudgment.team === 'none') {
            setError("본인의 판정을 먼저 선택해주세요.");
            return;
        }

        setIsAnalyzing(true);
        setError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
            const model = "gemini-3-flash-preview";

            // Convert video to base64
            const reader = new FileReader();
            const base64Promise = new Promise<string>((resolve) => {
                reader.onload = () => {
                    const base64 = (reader.result as string).split(',')[1];
                    resolve(base64);
                };
                reader.readAsDataURL(fileToAnalyze as Blob);
            });

            const base64Data = await base64Promise;

            const prompt = `
                이 경기 영상을 분석해주세요. 
                홍(Red)팀과 청(Blue)팀 중 득점한 팀이 있는지, 있다면 몇 점인지 판정해주세요.
                응답은 반드시 아래와 같은 JSON 형식으로만 해주세요:
                { "winner": "red" | "blue" | "none", "points": number }
                
                참고: 태권도 또는 격투기 경기 규칙을 따릅니다.
            `;

            const response = await ai.models.generateContent({
                model: model,
                contents: [
                    {
                        parts: [
                            { text: prompt },
                            {
                                inlineData: {
                                    mimeType: (fileToAnalyze as any).type || "video/webm",
                                    data: base64Data
                                }
                            }
                        ]
                    }
                ],
                config: {
                    responseMimeType: "application/json"
                }
            });

            const result = JSON.parse(response.text || "{}");
            setAiResult(result);

            // Compare judgments
            if (result.winner === userJudgment.team && result.points === userJudgment.points) {
                addLog(`AI 판독 일치: ${userJudgment.team === 'red' ? '홍' : '청'} +${userJudgment.points}점 인정`);
                onApplyScore(userJudgment.team as 'red' | 'blue', userJudgment.points);
                alert("AI와 판정이 일치합니다! 점수가 반영되었습니다.");
            } else {
                addLog(`AI 판독 불일치: AI는 ${result.winner === 'red' ? '홍' : result.winner === 'blue' ? '청' : '무득점'} ${result.points}점으로 판정함`);
                alert(`AI와 판정이 일치하지 않습니다.\nAI 판정: ${result.winner === 'red' ? '홍' : result.winner === 'blue' ? '청' : '무득점'} ${result.points}점`);
            }

        } catch (err: any) {
            console.error("AI Analysis Error:", err);
            setError("AI 분석 중 오류가 발생했습니다: " + err.message);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 300, display: 'flex', 
            justifyContent: 'center', alignItems: 'center', padding: '20px'
        }}>
            <div style={{
                backgroundColor: '#1e1e1e', width: '90%', maxWidth: '1000px', 
                borderRadius: '16px', border: '2px solid #FFD700', overflow: 'hidden',
                display: 'flex', flexDirection: 'column', maxHeight: '90vh'
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px', background: '#222', borderBottom: '1px solid #333',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                    <h2 style={{ color: '#FFD700', margin: 0 }}>🤖 AI 비디오 판독 시스템</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
                </div>

                <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                    {/* Left: Video Upload & Preview */}
                    <div style={{ flex: 1, padding: '20px', borderRight: '1px solid #333', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            style={{
                                flex: 1, border: '2px dashed #444', borderRadius: '12px',
                                display: 'flex', justifyContent: 'center', alignItems: 'center',
                                cursor: 'pointer', overflow: 'hidden', position: 'relative',
                                background: '#111'
                            }}
                        >
                            {videoPreview ? (
                                <video src={videoPreview} controls style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            ) : (
                                <div style={{ textAlign: 'center', color: '#666' }}>
                                    <div style={{ fontSize: '3rem' }}>📁</div>
                                    <p>클릭하여 경기 영상 업로드</p>
                                </div>
                            )}
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileChange} 
                                accept="video/*" 
                                style={{ display: 'none' }} 
                            />
                        </div>
                        {videoFile && <p style={{ color: '#aaa', fontSize: '0.9rem' }}>파일: {videoFile.name}</p>}
                    </div>

                    {/* Right: Judgment & Controls */}
                    <div style={{ width: '350px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', background: '#181818' }}>
                        <div>
                            <h3 style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '15px' }}>1. 본인의 판정 선택</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button 
                                        onClick={() => setUserJudgment({ ...userJudgment, team: 'red' })}
                                        style={{ 
                                            flex: 1, padding: '10px', borderRadius: '8px', border: 'none',
                                            background: userJudgment.team === 'red' ? '#f00' : '#300',
                                            color: '#fff', fontWeight: 'bold', cursor: 'pointer'
                                        }}
                                    >홍 (RED)</button>
                                    <button 
                                        onClick={() => setUserJudgment({ ...userJudgment, team: 'blue' })}
                                        style={{ 
                                            flex: 1, padding: '10px', borderRadius: '8px', border: 'none',
                                            background: userJudgment.team === 'blue' ? '#00f' : '#003',
                                            color: '#fff', fontWeight: 'bold', cursor: 'pointer'
                                        }}
                                    >청 (BLUE)</button>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
                                    {[1, 2, 3].map(p => (
                                        <button 
                                            key={p}
                                            onClick={() => setUserJudgment({ ...userJudgment, points: p })}
                                            style={{ 
                                                padding: '10px', borderRadius: '8px', border: 'none',
                                                background: userJudgment.points === p ? '#FFD700' : '#333',
                                                color: userJudgment.points === p ? '#000' : '#fff',
                                                fontWeight: 'bold', cursor: 'pointer'
                                            }}
                                        >+{p}점</button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto' }}>
                            {error && <p style={{ color: '#f44', fontSize: '0.9rem', marginBottom: '10px' }}>{error}</p>}
                            <button 
                                onClick={analyzeVideo}
                                disabled={isAnalyzing || !videoFile || userJudgment.team === 'none'}
                                style={{
                                    width: '100%', padding: '15px', borderRadius: '12px', border: 'none',
                                    background: isAnalyzing ? '#444' : 'linear-gradient(45deg, #FFD700, #FFA500)',
                                    color: '#000', fontWeight: 'bold', fontSize: '1.1rem',
                                    cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                                    boxShadow: '0 4px 15px rgba(255, 215, 0, 0.3)'
                                }}
                            >
                                {isAnalyzing ? 'AI 분석 중...' : 'AI 분석 시작'}
                            </button>
                        </div>

                        {aiResult && (
                            <div style={{ 
                                padding: '15px', background: '#222', borderRadius: '12px', 
                                border: '1px solid #444', marginTop: '10px'
                            }}>
                                <h4 style={{ color: '#FFD700', margin: '0 0 10px 0' }}>AI 분석 결과</h4>
                                <p style={{ color: '#fff', margin: 0 }}>
                                    판정: <span style={{ color: aiResult.winner === 'red' ? '#f44' : aiResult.winner === 'blue' ? '#44f' : '#fff' }}>
                                        {aiResult.winner === 'red' ? '홍 (RED)' : aiResult.winner === 'blue' ? '청 (BLUE)' : '무득점'}
                                    </span>
                                </p>
                                <p style={{ color: '#fff', margin: '5px 0 0 0' }}>점수: {aiResult.points}점</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIReviewModal;
