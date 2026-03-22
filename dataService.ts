import { useState } from 'react';

// --- Types ---
export type ParticipantStatus = 'pending' | 'pass' | 'fail' | 'absent';

export interface Participant {
  id: number;
  name: string;
  gym: string;
  division: string;
  gender: '남' | '여';
  weightClass: string;
  status: ParticipantStatus;
  measuredWeight?: string;
}

export const DIVISIONS = [
  { id: 'elem_low', name: '초등부(저)', gender: 'mixed', weights: ['-25kg', '-30kg', '-35kg', '+35kg'] },
  { id: 'elem_high', name: '초등부(고)', gender: 'mixed', weights: ['-30kg', '-35kg', '-40kg', '-45kg', '+45kg'] },
  { id: 'middle_m', name: '중등부(남)', gender: 'male', weights: ['-45kg', '-48kg', '-51kg', '-55kg', '-59kg', '-63kg', '-68kg', '-73kg', '-78kg', '+78kg'] },
  { id: 'middle_f', name: '중등부(여)', gender: 'female', weights: ['-40kg', '-43kg', '-46kg', '-49kg', '-53kg', '-58kg', '-63kg', '+63kg'] },
  { id: 'high_m', name: '고등부(남)', gender: 'male', weights: ['-51kg', '-55kg', '-59kg', '-63kg', '-68kg', '-73kg', '-78kg', '+78kg'] },
  { id: 'high_f', name: '고등부(여)', gender: 'female', weights: ['-46kg', '-49kg', '-53kg', '-58kg', '-63kg', '-68kg', '+68kg'] },
  { id: 'adult_m', name: '일반부(남)', gender: 'male', weights: ['-58kg', '-63kg', '-68kg', '-75kg', '-85kg', '+85kg'] },
  { id: 'adult_f', name: '일반부(여)', gender: 'female', weights: ['-50kg', '-55kg', '-60kg', '-65kg', '+65kg'] },
];

const SURNAMES = "김이박최정강조윤장임한오서신권황안송류전홍고문양손배조백허유남심노정하곽성차주우구신임나전민유진지엄채원천방공강현함변염양변여추노도소신석선설마길주연방위표명기반왕금옥육인맹제모장남탁국여진어은편구용".split("");
const GIVEN_NAMES = [
  "민준", "서준", "도윤", "예준", "시우", "하준", "지호", "주원", "지우", "준우", "준서", "현우", "예성", "건우", "현준", "우진", "선우", "서진", "연우", "정우", 
  "승우", "승현", "시현", "준영", "유준", "승민", "지후", "성민", "준혁", "은우", "지훈", "재윤", "시윤", "동현", "수현", "재원", "민재", "현서", "도현", "건", 
  "지한", "지성", "승준", "서우", "현성", "준호", "승원", "민성", "우빈", "재민", "준", "민규", "지원", "승호", "규민", "시후", "진우", "민수", "은성", "재현", 
  "동훈", "성현", "민석", "준서", "지환", "승재", "태윤", "민찬", "시원", "우주", "재영", "성준", "민호", "시온", "예성", "지원", "승빈", "정민", "태현", "지율", 
  "민우", "재혁", "현수", "성훈", "규빈", "하민", "준성", "우성", "진호", "태민", "건호", "수민", "예승", "윤성", "민혁", "현민", "도훈", "상현", "영준", "서현", 
  "정현", "승후", "승윤", "태양", "은찬", "시율", "준희", "시훈", "동우", "승훈", "서원", "태준", "우림", "재우", "성빈", "은호", "민기", "예찬", "준수", "하진", 
  "지민", "성윤", "주혁", "민서", "도율", "시혁", "성진", "규림", "태성", "지안", "재성", "현진", "예담", "현승", "서율", "하율", "도영", "은솔", "지온", "예림", 
  "서윤", "수아", "하윤", "지아", "서연", "소서", "예은", "수빈", "지유", "예린", "민서", "하은", "윤서", "채원", "지우", "서현", "규리", "다은", "은서", "지민", 
  "서영", "윤아", "예원", "예서", "지원", "수진", "소율", "지현", "예진", "채은", "수민", "지윤", "은지", "시은", "민지", "연우", "하린", "다인", "예나", "유진", 
  "수현", "소윤", "민주", "지수", "민아", "나은", "혜원", "서은", "예지", "다연", "서진", "수영", "주아", "시아", "채윤", "유나", "다현", "서아", "민채", "소은", 
  "나윤", "유주", "채아", "윤지", "가은", "서우", "민경", "혜진", "예슬", "수연", "지안", "규빈", "은우", "리아", "하영", "유림", "현지", "소현", "민솔", "예주", 
  "서인", "유하", "채린", "아인", "도연", "혜린", "다온", "주은", "연서", "하율", "서율", "시현", "정원", "소민", "채민", "아윤", "서하", "채이", "윤하", "은채", 
  "나연", "승아", "채율", "서희", "연아", "소담", "예빈", "지율", "하윤", "태희", "민하", "사랑", "시온"
];

const GYM_PREFIXES = [
  "서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", 
  "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"
];

const REAL_GYM_NAMES = [
  "JE양우합기도", "JTA무림합기도팀", "강호체육관팀", "강호합기도팀", "국무원합기도체육관",
  "군산강호합기도팀", "금강합기도팀", "금빛합기도팀", "다온합기도팀", "대구화랑합기도팀",
  "대덕합기도장팀", "대한합기도팀", "드림팀합기도팀", "드림합기도팀(남산 )", "라이온경찰합기도팀",
  "라이온합기도검무관팀", "멀티오짐팀", "명성합기도팀", "명품타이거즈팀", "무극멀티짐팀",
  "무림합기도팀", "무무관 화랑합기도장팀", "영직체육관", "영통합기도2팀", "용인대동양합기도",
  "용인대서림합기도팀", "용호문합기도팀", "용호체육관 팀", "울진합기도수덕관팀", "을지관 인무도장팀",
  "일무관합기도팀", "일무합기도_팀", "전북합기도팀", "정무관합기도팀", "죽전합기도팀",
  "참좋은신방합기도팀", "천무도담합기도팀", "천안합기도연무관/팀", "천안화랑합기도팀", "천지관도안합기도팀",
  "청학합기도팀", "최강합기도천지관팀", "충의합기도팀", "컴뱃합기도진무관팀", "타이거 합기도",
  "쌍용합기도", "청산관합기도"
];

// --- Singleton State ---
class DataService {
  private static instance: DataService;
  private participants: Participant[] = [];
  private bracketCache: Record<string, any[]> = {}; // Key: "Division-Weight"

  private constructor() {
    this.initializeParticipants();
  }

  public static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  private generateCandidates(): Participant[] {
    const candidates: Participant[] = [];
    for (let i = 0; i < 1500; i++) {
      const surname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
      const givenName = GIVEN_NAMES[Math.floor(Math.random() * GIVEN_NAMES.length)];
      
      const region = GYM_PREFIXES[Math.floor(Math.random() * GYM_PREFIXES.length)];
      const gymName = REAL_GYM_NAMES[Math.floor(Math.random() * REAL_GYM_NAMES.length)];
      
      const division = DIVISIONS[Math.floor(Math.random() * DIVISIONS.length)];
      const weight = division.weights[Math.floor(Math.random() * division.weights.length)];
      
      candidates.push({
        id: i + 1,
        name: `${surname}${givenName}`,
        gym: `${region} ${gymName}`,
        division: division.name,
        gender: division.gender === 'male' ? '남' : (division.gender === 'female' ? '여' : (Math.random() > 0.5 ? '남' : '여')),
        weightClass: weight,
        status: 'pending'
      });
    }
    return candidates;
  }

  private initializeParticipants() {
    const allCandidates = this.generateCandidates();
    // Shuffle and pick 600
    const shuffled = allCandidates.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 600).sort((a, b) => a.id - b.id);
    this.participants = selected;
  }

  public getParticipants(): Participant[] {
    return this.participants;
  }

  public updateParticipantStatus(id: number, status: ParticipantStatus) {
    this.participants = this.participants.map(p => p.id === id ? { ...p, status } : p);
  }

  public getBracket(division: string, weight: string): any[] {
    const key = `${division}-${weight}`;
    if (this.bracketCache[key]) {
      return this.bracketCache[key];
    }

    // Generate new bracket if not exists
    const targetParticipants = this.participants.filter(
      p => p.division === division && p.weightClass === weight
    );

    if (targetParticipants.length === 0) {
      return [];
    }

    // Shuffle for random seeding
    const shuffled = [...targetParticipants].sort(() => Math.random() - 0.5);
    
    const n = shuffled.length;
    let size = 1;
    while (size < n) size *= 2;

    const slots: (Participant | null)[] = new Array(size).fill(null);
    for (let i = 0; i < n; i++) {
      slots[i] = shuffled[i];
    }

    const rounds = [];
    let currentSlots = slots;
    let roundNum = 1;

    // Generate rounds until 1 match remains (Final)
    while (currentSlots.length > 1) {
      const matches = [];
      const nextSlots = [];

      for (let i = 0; i < currentSlots.length; i += 2) {
        const p1 = currentSlots[i];
        const p2 = currentSlots[i+1];

        // Determine winner/next slot placeholder
        let winnerPlaceholder: any = null;
        if (p1 && !p2) winnerPlaceholder = p1; // Bye
        else if (!p1 && p2) winnerPlaceholder = p2; // Bye
        else if (!p1 && !p2) winnerPlaceholder = null;
        else winnerPlaceholder = { name: '승자', isPlaceholder: true };

        matches.push({
          id: `R${roundNum}-M${i/2 + 1}`,
          p1,
          p2,
          isBye: !p1 || !p2
        });

        nextSlots.push(winnerPlaceholder);
      }

      rounds.push({
        roundNum,
        name: currentSlots.length === 2 ? '결승 (Final)' : 
              currentSlots.length === 4 ? '4강 (Semi-final)' : 
              currentSlots.length === 8 ? '8강 (Quarter-final)' : 
              `${currentSlots.length}강 (Round of ${currentSlots.length})`,
        matches
      });
      
      currentSlots = nextSlots;
      roundNum++;
    }

    this.bracketCache[key] = rounds;
    return rounds;
  }

  // Force regenerate a bracket (e.g. if user wants to reshuffle)
  public regenerateBracket(division: string, weight: string): any[] {
    const key = `${division}-${weight}`;
    delete this.bracketCache[key];
    return this.getBracket(division, weight);
  }
}

export default DataService;
