import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// --- Data Generators ---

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
  "나연", "승아", "채율", "서희", "연아", "소담", "예빈", "지율", "하윤", "태희", "민하", "사랑", "시온",
  // Additional 3000 names (generated)
  "가람", "가온", "가을", "가희", "강민", "강우", "강현", "건영", "건우", "건하", "건희", "경민", "경수", "경아", "경은", "경재", "경준", "경진", "경태", "경호", "경훈", "경희", "계영", "고은", "관우", "광민", "광수", "광영", "광우", "광현", "광호", "광훈", "광희", "규나", "규동", "규리", "규민", "규빈", "규연", "규영", "규원", "규진", "규태", "규하", "규한", "규현", "규호", "규희", "근영", "근우", "근호", "기범", "기성", "기영", "기우", "기원", "기윤", "기태", "기현", "기호", "기훈", "나경", "나나", "나래", "나리", "나미", "나영", "나온", "나우", "나원", "나윤", "나은", "나현", "나희", "남규", "남기", "남수", "남영", "남우", "남윤", "남준", "남진", "남현", "남호", "남훈", "남희", "노아", "노을", "다경", "다나", "다래", "다미", "다빈", "다솜", "다아", "다영", "다온", "다원", "다윤", "다은", "다인", "다정", "다현", "다혜", "다희", "단비", "단아", "단우", "단하", "대경", "대규", "대성", "대영", "대우", "대원", "대윤", "대현", "대호", "대훈", "도경", "도규", "도담", "도란", "도영", "도원", "도윤", "도은", "도준", "도진", "도현", "도형", "도혜", "도호", "도훈", "도희", "동건", "동규", "동기", "동민", "동수", "동아", "동연", "동영", "동우", "동원", "동윤", "동은", "동준", "동진", "동하", "동현", "동호", "동훈", "동희", "두나", "두리", "두영", "두현", "라온", "라윤", "라은", "라희", "래원", "로아", "로운", "로하", "루나", "루다", "루리", "루아", "루오", "루이", "루하", "루희", "리나", "리안", "리우", "리원", "리윤", "리은", "리하", "리현", "명규", "명기", "명수", "명아", "명연", "명우", "명원", "명윤", "명은", "명재", "명준", "명진", "명하", "명현", "명호", "명훈", "명희", "모아", "무경", "무성", "무영", "무원", "무윤", "무진", "무현", "문경", "문규", "문기", "문수", "문영", "문우", "문원", "문윤", "문정", "문준", "문진", "문태", "문하", "문현", "문호", "미경", "미나", "미래", "미리", "미소", "미수", "미아", "미연", "미영", "미우", "미원", "미윤", "미은", "미자", "미정", "미주", "미진", "미현", "미혜", "미호", "미희", "민경", "민규", "민기", "민나", "민서", "민석", "민선", "민성", "민수", "민아", "민영", "민우", "민원", "민윤", "민은", "민재", "민정", "민주", "민준", "민지", "민진", "민채", "민태", "민하", "민혁", "민현", "민호", "민홍", "민화", "민환", "민후", "민훈", "민희", "바다", "바름", "범규", "범기", "범수", "범영", "범우", "범준", "범진", "범태", "범호", "별아", "별하", "병규", "병기", "병민", "병수", "병우", "병윤", "병준", "병진", "병태", "병현", "병호", "병훈", "보경", "보나", "보라", "보람", "보리", "보미", "보민", "보배", "보성", "보아", "보연", "보영", "보우", "보원", "보윤", "보은", "보정", "보현", "보혜", "보희", "봄이", "봉수", "부경", "비주", "빈나", "빛나", "사라", "사랑", "산하", "상규", "상기", "상민", "상수", "상아", "상연", "상영", "상우", "상원", "상윤", "상은", "상준", "상진", "상태", "상하", "상현", "상호", "상훈", "상희", "새나", "새롬", "새벽", "새봄", "샘물", "서경", "서규", "서기", "서나", "서린", "서미", "서빈", "서아", "서연", "서영", "서우", "서원", "서윤", "서은", "서정", "서준", "서진", "서태", "서하", "서현", "서혜", "서호", "서후", "서희", "석규", "석기", "석민", "석영", "석우", "석원", "석윤", "석준", "석진", "석현", "석호", "석훈", "석희", "선경", "선규", "선기", "선미", "선민", "선빈", "선아", "선연", "선영", "선우", "선원", "선윤", "선은", "선재", "선정", "선주", "선준", "선진", "선태", "선하", "선혁", "선현", "선호", "선화", "선후", "선희", "설아", "설연", "설영", "설우", "설원", "설윤", "설은", "설하", "설현", "설희", "성경", "성규", "성기", "성나", "성래", "성미", "성민", "성빈", "성수", "성아", "성연", "성영", "성오", "성우", "성원", "성윤", "성은", "성재", "성정", "성주", "성준", "성진", "성태", "성하", "성현", "성혜", "성호", "성환", "성훈", "성희", "세경", "세나", "세린", "세미", "세민", "세빈", "세아", "세연", "세영", "세우", "세원", "세윤", "세은", "세인", "세정", "세준", "세진", "세태", "세하", "세현", "세호", "세훈", "세희", "소담", "소라", "소리", "소망", "소미", "소민", "소빈", "소아", "소연", "소영", "소우", "소원", "소윤", "소은", "소정", "소준", "소진", "소하", "소현", "소혜", "소희", "솔미", "솔빈", "솔아", "솔이", "솔지", "솔하", "솔희", "송아", "송연", "송이", "송하", "송현", "송희", "수경", "수나", "수린", "수미", "수민", "수빈", "수아", "수연", "수영", "수오", "수완", "수용", "수우", "수원", "수윤", "수은", "수인", "수재", "수정", "수지", "수진", "수찬", "수창", "수철", "수태", "수하", "수혁", "수현", "수혜", "수호", "수환", "수희", "순규", "순기", "순미", "순영", "순우", "순원", "순재", "순정", "순호", "순희", "슬기", "슬아", "슬옹", "슬우", "슬이", "슬하", "슬희", "승경", "승규", "승기", "승미", "승민", "승범", "승빈", "승수", "승아", "승연", "승영", "승오", "승우", "승원", "승윤", "승은", "승재", "승조", "승주", "승준", "승진", "승찬", "승철", "승태", "승하", "승한", "승혁", "승현", "승혜", "승호", "승환", "승훈", "승희", "시경", "시내", "시로", "시민", "시빈", "시아", "시연", "시영", "시온", "시완", "시용", "시우", "시원", "시윤", "시은", "시재", "시정", "시준", "시진", "시찬", "시하", "시현", "시호", "시환", "시훈", "시후", "시희", "신규", "신기", "신비", "신아", "신영", "신우", "신원", "신유", "신윤", "신은", "신재", "신정", "신주", "신준", "신태", "신하", "신혁", "신현", "신혜", "신호", "신후", "신희", "아라", "아란", "아람", "아랑", "아름", "아리", "아린", "아림", "아미", "아민", "아빈", "아성", "아연", "아영", "아원", "아윤", "아은", "아인", "아정", "아준", "아진", "아현", "아혜", "아호", "아희", "안나", "안수", "안영", "안우", "안재", "안준", "안진", "안현", "안호", "양수", "양우", "양원", "양윤", "양준", "양진", "양현", "양호", "어진", "엄지", "여경", "여름", "여리", "여민", "여빈", "여울", "여원", "여윤", "여은", "여진", "여현", "여희", "연경", "연두", "연미", "연민", "연빈", "연서", "연석", "연수", "연아", "연오", "연우", "연원", "연유", "연윤", "연은", "연재", "연정", "연주", "연준", "연지", "연진", "연태", "연하", "연호", "연화", "연후", "연희", "영경", "영광", "영규", "영기", "영남", "영동", "영래", "영미", "영민", "영빈", "영서", "영석", "영선", "영수", "영신", "영아", "영안", "영애", "영연", "영오", "영우", "영원", "영윤", "영은", "영일", "영재", "영정", "영조", "영주", "영준", "영지", "영진", "영찬", "영창", "영철", "영태", "영하", "영한", "영해", "영호", "영화", "영환", "영훈", "영희", "예경", "예나", "예담", "예랑", "예리", "예림", "예린", "예미", "예민", "예빈", "예서", "예선", "예성", "예솔", "예슬", "예승", "예아", "예안", "예연", "예영", "예오", "예온", "예우", "예원", "예윤", "예은", "예이", "예인", "예재", "예정", "예주", "예준", "예지", "예진", "예찬", "예하", "예한", "예현", "예호", "예후", "예희", "오성", "오영", "오윤", "오현", "옥경", "옥규", "옥기", "옥미", "옥민", "옥빈", "옥선", "옥수", "옥연", "옥영", "옥우", "옥원", "옥윤", "옥은", "옥자", "옥재", "옥정", "옥주", "옥준", "옥진", "옥현", "옥화", "옥환", "옥희", "완규", "완기", "완수", "완영", "완우", "완재", "완준", "완진", "완태", "완호", "완희", "요한", "용규", "용기", "용민", "용범", "용석", "용수", "용승", "용언", "용연", "용영", "용우", "용원", "용윤", "용은", "용재", "용정", "용주", "용준", "용진", "용찬", "용철", "용태", "용하", "용한", "용현", "용호", "용화", "용환", "용훈", "용희", "우경", "우규", "우기", "우남", "우람", "우림", "우민", "우빈", "우석", "우성", "우수", "우승", "우신", "우아", "우연", "우영", "우용", "우원", "우윤", "우은", "우인", "우재", "우정", "우종", "우주", "우준", "우진", "우찬", "우창", "우철", "우태", "우하", "우한", "우혁", "우현", "우호", "우환", "우훈", "우희", "욱진", "운성", "운영", "운재", "운정", "운호", "웅기", "웅재", "원경", "원규", "원기", "원미", "원민", "원빈", "원석", "원선", "원성", "원수", "원식", "원아", "원연", "원영", "원오", "원우", "원유", "원윤", "원은", "원일", "원재", "원정", "원종", "원주", "원준", "원지", "원진", "원찬", "원창", "원철", "원태", "원하", "원혁", "원현", "원호", "원홍", "원화", "원환", "원훈", "원희", "위성", "위영", "위원", "위재", "위정", "유경", "유나", "유남", "유담", "유라", "유란", "유래", "유리", "유림", "유린", "유미", "유민", "유빈", "유산", "유상", "유서", "유석", "유선", "유성", "유수", "유신", "유아", "유안", "유연", "유영", "유오", "유온", "유완", "유용", "유우", "유원", "유윤", "유은", "유이", "유인", "유재", "유정", "유종", "유주", "유준", "유지", "유진", "유찬", "유창", "유철", "유태", "유하", "유한", "유혁", "유현", "유혜", "유호", "유화", "유환", "유훈", "유희", "윤경", "윤규", "윤기", "윤나", "윤담", "윤래", "윤미", "윤민", "윤빈", "윤서", "윤석", "윤선", "윤성", "윤수", "윤슬", "윤승", "윤신", "윤아", "윤안", "윤연", "윤영", "윤오", "윤우", "윤원", "윤은", "윤이", "윤일", "윤재", "윤정", "윤종", "윤주", "윤준", "윤지", "윤진", "윤찬", "윤창", "윤철", "윤태", "윤하", "윤한", "윤혁", "윤현", "윤혜", "윤호", "윤홍", "윤화", "윤환", "윤후", "윤훈", "윤희", "율아", "율하", "율희", "은경", "은규", "은기", "은나", "은단", "은미", "은민", "은별", "은비", "은빈", "은서", "은석", "은선", "은성", "은수", "은승", "은아", "은안", "은연", "은영", "은오", "은우", "은원", "은유", "은윤", "은율", "은재", "은정", "은종", "은주", "은준", "은지", "은진", "은찬", "은창", "은채", "은철", "은태", "은파", "은하", "은한", "은혁", "은현", "은혜", "은호", "은홍", "은화", "은환", "은후", "은훈", "은희", "의건", "의경", "의규", "의기", "의민", "의석", "의수", "의영", "의우", "의원", "의윤", "의재", "의정", "의준", "의진", "의찬", "의철", "의태", "의현", "의호", "의훈", "이경", "이나", "이담", "이레", "이루", "이룬", "이룸", "이린", "이미", "이민", "이빈", "이서", "이석", "이선", "이성", "이수", "이슬", "이승", "이안", "이연", "이영", "이온", "이우", "이원", "이윤", "이은", "이재", "이정", "이주", "이준", "이지", "이진", "이찬", "이창", "이채", "이철", "이태", "이하", "이한", "이현", "이혜", "이호", "이화", "이환", "이후", "이훈", "이희", "익수", "익준", "익현", "인경", "인규", "인기", "인나", "인미", "인민", "인서", "인석", "인선", "인성", "인수", "인아", "인연", "인영", "인오", "인우", "인원", "인윤", "인은", "인재", "인정", "인종", "인주", "인준", "인지", "인진", "인찬", "인창", "인철", "인태", "인하", "인한", "인혁", "인현", "인혜", "인호", "인화", "인환", "인후", "인훈", "인희", "일경", "일규", "일기", "일도", "일민", "일석", "일성", "일수", "일영", "일우", "일원", "일윤", "일재", "일정", "일주", "일준", "일진", "일찬", "일태", "일하", "일현", "일호", "일훈", "일희", "자경", "자민", "자영", "자우", "자원", "자윤", "자은", "자현", "자혜", "자호", "자희", "장규", "장기", "장미", "장민", "장석", "장수", "장아", "장연", "장영", "장우", "장원", "장윤", "장은", "장일", "장재", "장정", "장주", "장준", "장진", "장태", "장하", "장혁", "장현", "장호", "장훈", "장희", "재경", "재광", "재규", "재기", "재나", "재남", "재덕", "재동", "재라", "재림", "재명", "재미", "재민", "재범", "재빈", "재서", "재석", "재선", "재성", "재수", "재승", "재신", "재아", "재안", "재연", "재영", "재오", "재완", "재용", "재우", "재원", "재유", "재윤", "재은", "재이", "재인", "재일", "재정", "재종", "재주", "재준", "재지", "재진", "재찬", "재창", "재철", "재태", "재하", "재한", "재혁", "재현", "재혜", "재호", "재홍", "재화", "재환", "재훈", "재희", "전영", "전우", "전원", "전윤", "전재", "전준", "전진", "전현", "전호", "전훈", "전희", "정경", "정광", "정규", "정기", "정남", "정담", "정동", "정라", "정림", "정명", "정미", "정민", "정범", "정빈", "정서", "정석", "정선", "정성", "정수", "정승", "정신", "정아", "정안", "정연", "정영", "정오", "정완", "정용", "정우", "정원", "정유", "정윤", "정은", "정이", "정인", "정일", "정재", "정주", "정준", "정지", "정진", "정찬", "정창", "정채", "정철", "정태", "정하", "정한", "정혁", "정현", "정혜", "정호", "정홍", "정화", "정환", "정훈", "정희", "제경", "제규", "제기", "제민", "제석", "제성", "제수", "제아", "제연", "제영", "제우", "제원", "제윤", "제은", "제인", "제재", "제정", "제주", "제준", "제진", "제찬", "제창", "제철", "제태", "제하", "제한", "제혁", "제현", "제호", "제홍", "제훈", "제희", "조아", "조안", "조연", "조영", "조우", "조원", "조윤", "조은", "조현", "조희", "종경", "종규", "종기", "종남", "종대", "종민", "종범", "종석", "종선", "종성", "종수", "종승", "종아", "종연", "종영", "종오", "종우", "종원", "종윤", "종은", "종인", "종일", "종재", "종정", "종주", "종준", "종지", "종진", "종찬", "종창", "종철", "종태", "종하", "종한", "종혁", "종현", "종호", "종홍", "종화", "종환", "종훈", "종희", "주경", "주규", "주기", "주나", "주남", "주다", "주람", "주리", "주림", "주미", "주민", "주빈", "주서", "주석", "주선", "주성", "주수", "주승", "주신", "주아", "주안", "주연", "주영", "주오", "주완", "주용", "주우", "주원", "주윤", "주은", "주이", "주인", "주일", "주재", "주정", "주종", "주준", "주지", "주진", "주찬", "주창", "주채", "주철", "주태", "주하", "주한", "주혁", "주현", "주혜", "주호", "주홍", "주화", "주환", "주훈", "주희", "준경", "준규", "준기", "준남", "준모", "준미", "준민", "준범", "준빈", "준서", "준석", "준선", "준성", "준수", "준승", "준신", "준아", "준안", "준연", "준영", "준오", "준완", "준용", "준우", "준원", "준유", "준윤", "준은", "준이", "준인", "준일", "준재", "준정", "준종", "준지", "준진", "준찬", "준창", "준채", "준철", "준태", "준하", "준한", "준혁", "준현", "준혜", "준호", "준홍", "준화", "준환", "준후", "준훈", "준희", "지경", "지광", "지규", "지기", "지나", "지남", "지담", "지동", "지라", "지래", "지리", "지림", "지명", "지미", "지민", "지범", "지빈", "지서", "지석", "지선", "지성", "지수", "지승", "지신", "지아", "지안", "지연", "지영", "지오", "지온", "지완", "지용", "지우", "지원", "지유", "지윤", "지은", "지이", "지인", "지일", "지재", "지정", "지종", "지주", "지준", "지진", "지찬", "지창", "지채", "지철", "지태", "지하", "지한", "지혁", "지현", "지혜", "지호", "지홍", "지화", "지환", "지후", "지훈", "지희", "진경", "진광", "진규", "진기", "진나", "진남", "진리", "진명", "진미", "진민", "진범", "진별", "진보", "진빈", "진서", "진석", "진선", "진성", "진수", "진승", "진신", "진아", "진안", "진연", "진영", "진오", "진완", "진용", "진우", "진원", "진유", "진윤", "진은", "진이", "진인", "진일", "진재", "진정", "진종", "진주", "진준", "진지", "진찬", "진창", "진채", "진철", "진태", "진하", "진한", "진혁", "진현", "진혜", "진호", "진홍", "진화", "진환", "진후", "진훈", "진희", "차경", "차민", "차영", "차우", "차원", "차윤", "차은", "차준", "차진", "차현", "차호", "차훈", "차희", "찬경", "찬규", "찬기", "찬미", "찬민", "찬빈", "찬서", "찬석", "찬선", "찬성", "찬수", "찬승", "찬아", "찬연", "찬영", "찬우", "찬원", "찬유", "찬윤", "찬은", "찬이", "찬재", "찬정", "찬종", "찬주", "찬준", "찬지", "찬진", "찬태", "찬하", "찬한", "찬혁", "찬현", "찬혜", "찬호", "찬홍", "찬화", "찬환", "찬후", "찬훈", "찬희", "창경", "창규", "창기", "창민", "창범", "창석", "창선", "창성", "창수", "창승", "창아", "창연", "창영", "창오", "창우", "창원", "창윤", "창은", "창이", "창일", "창재", "창정", "창종", "창주", "창준", "창지", "창진", "창찬", "창철", "창태", "창하", "창한", "창혁", "창현", "창호", "창홍", "창화", "창환", "창훈", "창희", "채경", "채규", "채나", "채담", "채라", "채리", "채림", "채린", "채미", "채민", "채빈", "채서", "채석", "채선", "채성", "채수", "채승", "채아", "채안", "채연", "채영", "채오", "채우", "채원", "채유", "채윤", "채은", "채이", "채인", "채일", "채정", "채종", "채주", "채준", "채지", "채진", "채하", "채한", "채혁", "채현", "채혜", "채호", "채홍", "채화", "채환", "채훈", "채희", "천경", "천규", "천기", "천민", "천석", "천성", "천수", "천승", "천아", "천연", "천영", "천우", "천원", "천윤", "천은", "천재", "천정", "천종", "천주", "천준", "천지", "천진", "천태", "천하", "천한", "천혁", "천현", "천호", "천홍", "천화", "천환", "천훈", "천희", "철규", "철기", "철민", "철범", "철석", "철수", "철승", "철영", "철우", "철원", "철윤", "철은", "철재", "철정", "철종", "철주", "철준", "철진", "철현", "철호", "철환", "철훈", "철희", "초롱", "초아", "초연", "초영", "초원", "초윤", "초은", "초이", "초하", "초현", "초혜", "초희", "최안", "충기", "충민", "충석", "충성", "충수", "충영", "충우", "충원", "충윤", "충재", "충정", "충현", "충호", "충훈", "충희", "치우", "치원", "치윤", "치은", "치현", "치호", "치훈", "태경", "태광", "태규", "태기", "태남", "태라", "태람", "태랑", "태리", "태림", "태린", "태미", "태민", "태범", "태빈", "태서", "태석", "태선", "태성", "태수", "태승", "태신", "태아", "태안", "태연", "태영", "태오", "태완", "태용", "태우", "태원", "태유", "태윤", "태은", "태이", "태인", "태일", "태재", "태정", "태종", "태주", "태준", "태지", "태진", "태찬", "태창", "태철", "태하", "태한", "태혁", "태현", "태혜", "태호", "태홍", "태화", "태환", "태훈", "태희", "파란", "평안", "평온", "평화", "푸름", "필규", "필립", "필성", "필수", "필영", "필우", "필원", "필윤", "필재", "필정", "필주", "필준", "필진", "필현", "필호", "필훈", "필희", "하나", "하늘", "하니", "하다", "하람", "하랑", "하리", "하림", "하린", "하민", "하빈", "하서", "하선", "하성", "하수", "하승", "하아", "하안", "하연", "하영", "하오", "하온", "하용", "하우", "하원", "하유", "하윤", "하은", "하이", "하인", "하일", "하재", "하정", "하종", "하주", "하준", "하지", "하진", "하찬", "하창", "하채", "하철", "하태", "하한", "하혁", "하현", "하혜", "하호", "하홍", "하화", "하환", "하훈", "하희", "한결", "한경", "한규", "한기", "한나", "한남", "한노", "한누", "한라", "한루", "한리", "한림", "한미", "한민", "한별", "한빈", "한서", "한석", "한선", "한성", "한수", "한승", "한아", "한얼", "한연", "한영", "한오", "한우", "한원", "한유", "한윤", "한은", "한이", "한인", "한일", "한재", "한정", "한종", "한주", "한준", "한지", "한진", "한찬", "한창", "한채", "한철", "한태", "한표", "한하", "한혁", "한현", "한혜", "한호", "한홍", "한화", "한환", "한훈", "한희", "해나", "해담", "해랑", "해리", "해림", "해린", "해미", "해민", "해빈", "해서", "해선", "해성", "해수", "해승", "해아", "해연", "해영", "해오", "해우", "해원", "해윤", "해은", "해이", "해인", "해일", "해정", "해주", "해준", "해지", "해진", "해찬", "해창", "해철", "해태", "해하", "해한", "해현", "해혜", "해호", "해홍", "해화", "해환", "해훈", "해희", "행복", "향기", "향미", "향숙", "향아", "향연", "향원", "향윤", "향은", "향이", "향주", "향지", "향진", "향태", "향하", "향현", "향혜", "향호", "향희", "헌규", "헌기", "헌민", "헌수", "헌영", "헌우", "헌원", "헌윤", "헌재", "헌정", "헌주", "헌준", "헌진", "헌태", "헌하", "헌현", "헌호", "헌훈", "헌희", "현경", "현광", "현규", "현기", "현나", "현남", "현담", "현동", "현라", "현래", "현리", "현림", "현명", "현미", "현민", "현범", "현빈", "현서", "현석", "현선", "현성", "현수", "현승", "현신", "현아", "현안", "현연", "현영", "현오", "현우", "현원", "현유", "현윤", "현은", "현이", "현인", "현일", "현재", "현정", "현종", "현주", "현준", "현지", "현진", "현찬", "현창", "현채", "현철", "현태", "현파", "현하", "현한", "현혁", "현혜", "현호", "현홍", "현화", "현환", "현후", "현훈", "현희", "형규", "형기", "형민", "형석", "형선", "형성", "형수", "형승", "형아", "형연", "형영", "형오", "형우", "형원", "형윤", "형은", "형일", "형재", "형정", "형종", "형주", "형준", "형지", "형진", "형찬", "형창", "형철", "형태", "형하", "형한", "형혁", "형현", "형호", "형환", "형훈", "형희", "혜경", "혜규", "혜기", "혜나", "혜담", "혜라", "혜란", "혜리", "혜림", "혜린", "혜미", "혜민", "혜빈", "혜서", "혜석", "혜선", "혜성", "혜수", "혜승", "혜신", "혜아", "혜안", "혜연", "혜영", "혜오", "혜우", "혜원", "혜유", "혜윤", "혜은", "혜이", "혜인", "혜일", "혜재", "혜정", "혜종", "혜주", "혜준", "혜지", "혜진", "혜찬", "혜창", "혜채", "혜철", "혜태", "혜하", "혜한", "혜현", "혜호", "혜홍", "혜화", "혜환", "혜후", "혜훈", "혜희", "호경", "호규", "호기", "호남", "호민", "호빈", "호석", "호선", "호성", "호수", "호승", "호아", "호연", "호영", "호우", "호원", "호윤", "호은", "호일", "호재", "호정", "호종", "호주", "호준", "호지", "호진", "호찬", "호창", "호철", "호태", "호하", "호한", "호혁", "호현", "호혜", "호홍", "호화", "호환", "호훈", "호희", "홍규", "홍기", "홍민", "홍석", "홍선", "홍성", "홍수", "홍승", "홍아", "홍연", "홍영", "홍우", "홍원", "홍윤", "홍은", "홍일", "홍재", "홍정", "홍종", "홍주", "홍준", "홍지", "홍진", "홍찬", "홍창", "홍철", "홍태", "홍하", "홍한", "홍혁", "홍현", "홍혜", "홍호", "홍화", "홍환", "홍훈", "홍희", "화경", "화규", "화기", "화나", "화니", "화담", "화라", "화란", "화리", "화림", "화린", "화미", "화민", "화빈", "화서", "화석", "화선", "화성", "화수", "화승", "화아", "화연", "화영", "화오", "화우", "화원", "화유", "화윤", "화은", "화이", "화인", "화일", "화재", "화정", "화종", "화주", "화준", "화지", "화진", "화찬", "화창", "화채", "화철", "화태", "화하", "화한", "화혁", "화현", "화혜", "화호", "화홍", "화환", "화훈", "화희", "환규", "환기", "환민", "환석", "환성", "환수", "환승", "환영", "환우", "환원", "환윤", "환재", "환정", "환종", "환주", "환준", "환지", "환진", "환찬", "환창", "환철", "환태", "환하", "환한", "환혁", "환현", "환호", "환홍", "환화", "환훈", "환희", "황규", "황기", "황민", "황석", "황성", "황수", "황영", "황우", "황원", "황윤", "황재", "황정", "황주", "황준", "황진", "황찬", "황철", "황태", "황하", "황현", "황호", "황훈", "황희", "회경", "회규", "회기", "회민", "회석", "회성", "회수", "회영", "회우", "회원", "회윤", "회재", "회정", "회주", "회준", "회진", "회찬", "회철", "회태", "회하", "회현", "회호", "회훈", "회희", "효경", "효규", "효기", "효나", "효담", "효라", "효리", "효림", "효린", "효미", "효민", "효빈", "효서", "효석", "효선", "효성", "효수", "효승", "효신", "효아", "효안", "효연", "효영", "효오", "효우", "효원", "효유", "효윤", "효은", "효이", "효인", "효일", "효재", "효정", "효종", "효주", "효준", "효지", "효진", "효찬", "효창", "효채", "효철", "효태", "효하", "효한", "효혁", "효현", "효혜", "효호", "효홍", "효화", "효환", "효훈", "효희", "후경", "후규", "후기", "후남", "후민", "후석", "후성", "후수", "후승", "후영", "후우", "후원", "후윤", "후은", "후재", "후정", "후종", "후주", "후준", "후진", "후찬", "후창", "후철", "후태", "후하", "후한", "후혁", "후현", "후호", "후홍", "후화", "후환", "후훈", "후희", "훈규", "훈기", "훈민", "훈석", "훈성", "훈수", "훈승", "훈영", "훈우", "훈원", "훈윤", "훈재", "훈정", "훈종", "훈주", "훈준", "훈진", "훈찬", "훈창", "훈철", "훈태", "훈하", "훈한", "훈혁", "훈현", "훈호", "훈홍", "훈화", "훈환", "훈희", "휘경", "휘규", "휘기", "휘민", "휘석", "휘성", "휘수", "휘승", "휘영", "휘우", "휘원", "휘윤", "휘재", "휘정", "휘종", "휘주", "휘준", "휘진", "휘찬", "휘창", "휘철", "휘태", "휘하", "휘한", "휘혁", "휘현", "휘호", "휘홍", "휘화", "휘환", "휘훈", "휘희", "희경", "희규", "희기", "희나", "희도", "희라", "희락", "희란", "희래", "희로", "희루", "희리", "희림", "희린", "희망", "희명", "희모", "희무", "희문", "희미", "희민", "희범", "희별", "희보", "희복", "희봉", "희비", "희빈", "희산", "희상", "희서", "희석", "희선", "희설", "희성", "희세", "희소", "희솔", "희수", "희순", "희슬", "희승", "희시", "희신", "희아", "희안", "희애", "희양", "희언", "희연", "희영", "희예", "희오", "희옥", "희온", "희완", "희용", "희우", "희운", "희원", "희유", "희윤", "희율", "희은", "희을", "희이", "희인", "희일", "희자", "희재", "희정", "희제", "희조", "희종", "희주", "희준", "희지", "희진", "희찬", "희창", "희채", "희천", "희철", "희초", "희태", "희파", "희하", "희한", "희해", "희혁", "희현", "희형", "희혜", "희호", "희홍", "희화", "희환", "희황", "희효", "희후", "희훈"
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

const DIVISIONS = [
  { id: 'elem_low', name: '초등부(저)', gender: 'mixed', weights: ['-25kg', '-30kg', '-35kg', '+35kg'] },
  { id: 'elem_high', name: '초등부(고)', gender: 'mixed', weights: ['-30kg', '-35kg', '-40kg', '-45kg', '+45kg'] },
  { id: 'middle_m', name: '중등부(남)', gender: 'male', weights: ['-45kg', '-48kg', '-51kg', '-55kg', '-59kg', '-63kg', '-68kg', '-73kg', '-78kg', '+78kg'] },
  { id: 'middle_f', name: '중등부(여)', gender: 'female', weights: ['-40kg', '-43kg', '-46kg', '-49kg', '-53kg', '-58kg', '-63kg', '+63kg'] },
  { id: 'high_m', name: '고등부(남)', gender: 'male', weights: ['-51kg', '-55kg', '-59kg', '-63kg', '-68kg', '-73kg', '-78kg', '+78kg'] },
  { id: 'high_f', name: '고등부(여)', gender: 'female', weights: ['-46kg', '-49kg', '-53kg', '-58kg', '-63kg', '-68kg', '+68kg'] },
  { id: 'adult_m', name: '일반부(남)', gender: 'male', weights: ['-58kg', '-63kg', '-68kg', '-75kg', '-85kg', '+85kg'] },
  { id: 'adult_f', name: '일반부(여)', gender: 'female', weights: ['-50kg', '-55kg', '-60kg', '-65kg', '+65kg'] },
];

type ParticipantStatus = 'pending' | 'pass' | 'fail' | 'absent' | 'retest';

interface Participant {
  id: number;
  name: string;
  gym: string;
  division: string;
  gender: '남' | '여';
  weightClass: string;
  status: ParticipantStatus;
  measuredWeight?: string;
}

// Generate 1500 candidates
const generateCandidates = (): Participant[] => {
  const candidates: Participant[] = [];
  for (let i = 0; i < 1500; i++) {
    const surname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
    const givenName = GIVEN_NAMES[Math.floor(Math.random() * GIVEN_NAMES.length)];
    
    // Randomly pick a region and a gym from the real list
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
};

const generateRandomWeight = (weightClass: string, allWeights: string[]): string => {
  const isPlus = weightClass.startsWith('+');
  const value = parseInt(weightClass.replace(/[^0-9]/g, ''));
  
  let min: number;
  let max: number;
  
  if (isPlus) {
    min = value;
    max = value + 5; // Arbitrary range for + classes
  } else {
    const index = allWeights.indexOf(weightClass);
    if (index === 0) {
      min = value - 5; // Arbitrary range for first class
      max = value;
    } else {
      const prevWeightClass = allWeights[index - 1];
      const prevValue = parseInt(prevWeightClass.replace(/[^0-9]/g, ''));
      min = prevValue;
      max = value;
    }
  }
  
  // 30% chance to be way off
  if (Math.random() < 0.3) {
      min = value - 15;
      max = value + 15;
  }
  
  // Random weight with 1 decimal place
  const weight = (Math.random() * (max - min) + min).toFixed(1);
  return `${weight}kg`;
};

export default function WeighInApp() {
  const navigate = useNavigate();
  
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [activeTab, setActiveTab] = useState<'weigh-in' | 'bracket'>(() => {
    return (localStorage.getItem('activeTab') as 'weigh-in' | 'bracket') || 'weigh-in';
  });
  
  // Weigh-in filters
  const [filterDivision, setFilterDivision] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedParticipantId, setSelectedParticipantId] = useState<number | null>(null);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleWinnerConfirm = (matchId: string, winnerId: number, result?: string) => {
    const newBracketData = JSON.parse(JSON.stringify(bracketData));
    let bracketUpdated = false;

    for (let r = 0; r < newBracketData.length; r++) {
      const round = newBracketData[r];
      for (let m = 0; m < round.matches.length; m++) {
        const match = round.matches[m];
        if (match.id === matchId) {
          const winner = match.p1?.id === winnerId ? match.p1 : match.p2;
          if (winner) {
            match.winner = winner;
            match.result = result || "수동 확정";
            bracketUpdated = true;

            // Advance winner to next round
            const nextRoundIndex = r + 1;
            if (nextRoundIndex < newBracketData.length) {
              const nextRound = newBracketData[nextRoundIndex];
              const nextMatchIndex = Math.floor(m / 2);
              const isNextP1 = m % 2 === 0;
              
              if (nextRound.matches[nextMatchIndex]) {
                if (isNextP1) {
                  nextRound.matches[nextMatchIndex].p1 = winner;
                } else {
                  nextRound.matches[nextMatchIndex].p2 = winner;
                }
              }
            }
          }
        }
      }
    }
    
    if (bracketUpdated) {
      setBracketData(newBracketData);
      localStorage.setItem('currentBracket', JSON.stringify({
          division: bracketDivision,
          weight: bracketWeight,
          data: newBracketData
      }));
    }
  };

  const AddParticipantModal = () => {
    const [name, setName] = useState('');
    const [gym, setGym] = useState('');
    const [gender, setGender] = useState<'남' | '여'>('남');
    const [division, setDivision] = useState(DIVISIONS[0].name);
    const [weightClass, setWeightClass] = useState(DIVISIONS[0].weights[0]);

    if (!isAddModalOpen) return null;

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
        <div style={{ background: '#222', padding: '20px', borderRadius: '8px', width: '300px', color: 'white' }}>
          <h3>선수 추가</h3>
          <input placeholder="이름" value={name || ''} onChange={e => setName(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '8px' }} />
          <input placeholder="소속" value={gym || ''} onChange={e => setGym(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '8px' }} />
          <select value={gender || '남'} onChange={e => setGender(e.target.value as '남' | '여')} style={{ width: '100%', marginBottom: '10px', padding: '8px' }}>
            <option value="남">남</option>
            <option value="여">여</option>
          </select>
          <select value={division || ''} onChange={e => { setDivision(e.target.value); setWeightClass(DIVISIONS.find(d => d.name === e.target.value)!.weights[0]); }} style={{ width: '100%', marginBottom: '10px', padding: '8px' }}>
            {DIVISIONS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          <select value={weightClass || ''} onChange={e => setWeightClass(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '8px' }}>
            {DIVISIONS.find(d => d.name === division)!.weights.map(w => <option key={w} value={w}>{w}</option>)}
          </select>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setIsAddModalOpen(false)} style={{ flex: 1, padding: '10px' }}>취소</button>
            <button onClick={() => {
              const newParticipant = {
                id: Math.max(...participants.map(p => p.id)) + 1,
                name,
                gym,
                gender,
                division,
                weightClass,
                status: 'pending',
                measuredWeight: 0
              };
              setParticipants([...participants, newParticipant]);
              setIsAddModalOpen(false);
            }} style={{ flex: 1, padding: '10px', background: '#4caf50', color: 'white', 
              borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none' }}>추가</button>
          </div>
        </div>
      </div>
    );
  };

  const announce = (gym: string, name: string, color: '홍' | '청', count?: number) => {
    let message = `${color}, ${gym}, ${name}.`;
    if (count) {
      message = `${gym} ${name}, ${count}차 호명입니다.`;
    }
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = 'ko-KR';
    const voices = window.speechSynthesis.getVoices();
    const maleVoice = voices.find(v => v.name.includes('Google 한국어') || v.name.includes('Microsoft') || v.name.includes('Male'));
    if (maleVoice) utterance.voice = maleVoice;
    window.speechSynthesis.speak(utterance);
  };

  // Bracket filters
  const [bracketDivision, setBracketDivision] = useState<string>(() => {
    return localStorage.getItem('bracketDivision') || DIVISIONS[0].name;
  });
  const [bracketWeight, setBracketWeight] = useState<string>(() => {
    return localStorage.getItem('bracketWeight') || DIVISIONS[0].weights[0];
  });
  const [bracketData, setBracketData] = useState<any[]>([]);
  const [callCounts, setCallCounts] = useState<{ [key: string]: number }>({});

  const generateWeightsForAll = () => {
    setParticipants(prev => prev.map(p => {
      const division = DIVISIONS.find(d => d.name === p.division);
      if (!division) return p;
      return {
        ...p,
        measuredWeight: generateRandomWeight(p.weightClass, division.weights)
      };
    }));
  };

  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    const savedParticipants = localStorage.getItem('weighInParticipants');
    if (savedParticipants) {
      setParticipants(JSON.parse(savedParticipants));
    } else {
      const allCandidates = generateCandidates();
      // Shuffle and pick random count between 600 and 632
      const count = Math.floor(Math.random() * (632 - 600 + 1)) + 600;
      const shuffled = allCandidates.sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, count).sort((a, b) => a.id - b.id);
      setParticipants(selected);
      localStorage.setItem('weighInParticipants', JSON.stringify(selected));
    }
  }, []);

  // Save bracket settings when changed
  useEffect(() => {
    localStorage.setItem('bracketDivision', bracketDivision);
  }, [bracketDivision]);

  useEffect(() => {
    localStorage.setItem('bracketWeight', bracketWeight);
  }, [bracketWeight]);

  // Update bracket weight options when division changes
  useEffect(() => {
    const division = DIVISIONS.find(d => d.name === bracketDivision);
    if (division && !division.weights.includes(bracketWeight)) {
      const newWeight = division.weights[0];
      setBracketWeight(newWeight);
    }
  }, [bracketDivision]);

  // Save participants to localStorage whenever they change
  useEffect(() => {
    if (participants.length > 0) {
      localStorage.setItem('weighInParticipants', JSON.stringify(participants));
    }
  }, [participants]);

  const generateBracket = () => {
    // Try to load saved bracket first
    const savedBracketStr = localStorage.getItem('currentBracket');
    console.log('generateBracket: savedBracketStr', savedBracketStr);
    if (savedBracketStr) {
      const savedBracket = JSON.parse(savedBracketStr);
      console.log('generateBracket: savedBracket', savedBracket);
      if (savedBracket.division === bracketDivision && savedBracket.weight === bracketWeight) {
        // Check if we have valid data
        if (savedBracket.data && savedBracket.data.length > 0) {
           setBracketData(savedBracket.data);
           console.log('generateBracket: bracketData set from localStorage');
           return;
        }
      }
    }

    // Filter participants by selected division and weight
    const targetParticipants = participants.filter(
      p => p.division === bracketDivision && p.weightClass === bracketWeight
    );

    if (targetParticipants.length === 0) {
      setBracketData([]);
      // Clear saved bracket if empty
      localStorage.removeItem('currentBracket');
      return;
    }

    // Shuffle for random seeding
    const shuffled = [...targetParticipants].sort(() => Math.random() - 0.5);
    
    const n = shuffled.length;
    let size = 1;
    while (size < n) size *= 2;

    // Fill slots with participants and nulls (byes)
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
        let matchWinner: any = null;
        let matchResult: string | undefined = undefined;

        if (p1 && !p2) {
            winnerPlaceholder = p1;
            matchWinner = p1;
            matchResult = "부전승";
        } else if (!p1 && p2) {
            winnerPlaceholder = p2;
            matchWinner = p2;
            matchResult = "부전승";
        } else if (!p1 && !p2) {
            winnerPlaceholder = null;
        } else {
            winnerPlaceholder = { name: '승자', isPlaceholder: true };
        }

        matches.push({
          id: `R${roundNum}-M${i/2 + 1}`,
          p1,
          p2,
          isBye: !p1 || !p2,
          winner: matchWinner,
          result: matchResult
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

    setBracketData(rounds);
    
    // Save generated bracket
    localStorage.setItem('currentBracket', JSON.stringify({
      division: bracketDivision,
      weight: bracketWeight,
      data: rounds
    }));
  };

  // Generate bracket initially or when filters change (optional, maybe manual button is better)
  useEffect(() => {
    generateBracket();
  }, [bracketDivision, bracketWeight, participants]);

  // Listen for storage changes to update bracketData
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'currentBracket') {
        generateBracket();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [bracketDivision, bracketWeight, participants]);

  const [scannedAthleteIds, setScannedAthleteIds] = useState<number[]>([]);

  useEffect(() => {
    const loadScannedIds = () => {
      const saved = localStorage.getItem('scannedAthleteIds');
      if (saved) {
        try {
          setScannedAthleteIds(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse scanned IDs", e);
        }
      }
    };
    
    loadScannedIds();
    
    // Listen for changes from other tabs (AthleteScannerApp)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'scannedAthleteIds') {
        loadScannedIds();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleStatusChangeRef = useRef<(id: number, newStatus: ParticipantStatus) => void>(() => {});

  const handleStatusChange = (id: number, newStatus: ParticipantStatus) => {
    // Check if barcode scan is required for pass/fail/retest
    if (newStatus !== 'pending' && newStatus !== 'absent') {
      if (!scannedAthleteIds.includes(id)) {
        alert("바코드 체크인이 완료되지 않은 선수입니다.\n먼저 바코드를 스캔하여 출전 대기 처리를 해주세요.");
        return;
      }
    }

    setParticipants(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
    
    // If disqualified, automatically advance opponent in bracket
    if (newStatus === 'fail') {
      const newBracketData = JSON.parse(JSON.stringify(bracketDataRef.current));
      let bracketUpdated = false;

      for (let r = 0; r < newBracketData.length; r++) {
        const round = newBracketData[r];
        for (let m = 0; m < round.matches.length; m++) {
          const match = round.matches[m];
          // Find active match with this participant
          if (!match.winner && (match.p1?.id === id || match.p2?.id === id)) {
            const isP1 = match.p1?.id === id;
            const winner = isP1 ? match.p2 : match.p1;
            
            if (winner) {
              match.winner = winner;
              match.result = isP1 ? "청 승 (홍 실격)" : "홍 승 (청 실격)";
              bracketUpdated = true;

              // Advance winner to next round
              const nextRoundIndex = r + 1;
              if (nextRoundIndex < newBracketData.length) {
                const nextRound = newBracketData[nextRoundIndex];
                const nextMatchIndex = Math.floor(m / 2);
                const isNextP1 = m % 2 === 0;
                
                if (nextRound.matches[nextMatchIndex]) {
                  if (isNextP1) {
                    nextRound.matches[nextMatchIndex].p1 = winner;
                  } else {
                    nextRound.matches[nextMatchIndex].p2 = winner;
                  }
                }
              }
            }
          }
        }
      }

      if (bracketUpdated) {
        setBracketData(newBracketData);
        bracketDataRef.current = newBracketData;
        localStorage.setItem('currentBracket', JSON.stringify({
          division: bracketDivision,
          weight: bracketWeight,
          data: newBracketData
        }));
      }
    }
  };

  useEffect(() => {
    handleStatusChangeRef.current = handleStatusChange;
  });

  // Gamepad handling
  const lastButtonStateRef = useRef<{ [key: number]: boolean }>({});
  const lastAxisStateRef = useRef<{ [key: number]: number }>({ 3: 0 });
  const filteredParticipantsRef = useRef<Participant[]>([]);
  const participantsRef = useRef<Participant[]>([]);
  const bracketDataRef = useRef<any[]>([]);
  const callCountRef = useRef<{ [key: number]: number }>({});
  const activeTabRef = useRef<'weigh-in' | 'bracket'>('weigh-in');
  const selectedParticipantIdRef = useRef<number | null>(null);
  const selectedMatchIdRef = useRef<number | null>(null);

  useEffect(() => {
    activeTabRef.current = activeTab;
    selectedParticipantIdRef.current = selectedParticipantId;
    selectedMatchIdRef.current = selectedMatchId;
  }, [activeTab, selectedParticipantId, selectedMatchId]);

  const filteredParticipants = useMemo(() => {
    return participants.filter(p => {
      if (filterDivision !== 'all' && p.division !== filterDivision) return false;
      if (selectedStatus !== 'all' && p.status !== selectedStatus) return false;
      if (searchTerm && !p.name.includes(searchTerm) && !p.gym.includes(searchTerm)) return false;
      return true;
    });
  }, [participants, filterDivision, searchTerm, selectedStatus]);

  useEffect(() => {
    filteredParticipantsRef.current = filteredParticipants;
    participantsRef.current = participants;
    bracketDataRef.current = bracketData;
  }, [filteredParticipants, participants, bracketData]);

  useEffect(() => {
    let animationFrameId: number;

    const checkGamepad = () => {
      const gamepads = navigator.getGamepads();
      if (gamepads[0]) {
        const gp = gamepads[0];
        
        // Button A (Index 0) - Pass
        if (gp.buttons[0].pressed && !lastButtonStateRef.current[0]) {
          if (selectedParticipantIdRef.current !== null) {
            handleStatusChangeRef.current(selectedParticipantIdRef.current, 'pass');
          }
        }
        lastButtonStateRef.current[0] = gp.buttons[0].pressed;

        // Button B (Index 1) - Fail
        if (gp.buttons[1].pressed && !lastButtonStateRef.current[1]) {
          if (selectedParticipantIdRef.current !== null) {
            handleStatusChangeRef.current(selectedParticipantIdRef.current, 'fail');
          }
        }
        lastButtonStateRef.current[1] = gp.buttons[1].pressed;

        // Button LB (Index 4) - Call
        if (gp.buttons[4].pressed && !lastButtonStateRef.current[4]) {
          if (activeTabRef.current === 'weigh-in') {
            if (selectedParticipantIdRef.current !== null) {
              const participant = participantsRef.current.find(p => p.id === selectedParticipantIdRef.current);
              if (participant) {
                window.speechSynthesis.cancel();
                
                const nextCount = (callCountRef.current[selectedParticipantIdRef.current] || 0) + 1;
                callCountRef.current[selectedParticipantIdRef.current] = nextCount;

                let message = "";
                if (nextCount === 1) message = `${participant.gym} ${participant.name}, 1차 호명입니다.`;
                else if (nextCount === 2) message = `${participant.gym} ${participant.name}, 2차 호명입니다.`;
                else if (nextCount === 3) message = `${participant.gym} ${participant.name}, 3차 호명입니다.`;
                else {
                  message = `${participant.gym} ${participant.name}, 실격입니다.`;
                  handleStatusChangeRef.current(selectedParticipantIdRef.current, 'fail');
                  callCountRef.current[selectedParticipantIdRef.current] = 0;
                }

                const utterance = new SpeechSynthesisUtterance(message);
                utterance.lang = 'ko-KR';
                
                // Try to find a male voice
                const voices = window.speechSynthesis.getVoices();
                const maleVoice = voices.find(v => v.name.includes('Google 한국어') || v.name.includes('Microsoft') || v.name.includes('Male'));
                if (maleVoice) utterance.voice = maleVoice;
                
                window.speechSynthesis.speak(utterance);
              }
            }
          }
        }
        lastButtonStateRef.current[4] = gp.buttons[4].pressed;

        // Xbox Logo Button (Index 16) - Go to Scoreboard
        if (gp.buttons[16] && gp.buttons[16].pressed && !lastButtonStateRef.current[16] && activeTabRef.current === 'bracket') {
          if (selectedMatchIdRef.current !== null) {
            let match = null;
            let roundIndex = -1;
            let matchIndex = -1;
            for (let i = 0; i < bracketDataRef.current.length; i++) {
                const round = bracketDataRef.current[i];
                const mIdx = round.matches.findIndex((m: any) => m.id === selectedMatchIdRef.current);
                if (mIdx !== -1) {
                    match = round.matches[mIdx];
                    roundIndex = i;
                    matchIndex = mIdx;
                    break;
                }
            }
            
            if (match) {
              navigate('/scoreboard', {
                state: {
                  p1: match.p1,
                  p2: match.p2,
                  matchId: selectedMatchIdRef.current,
                  roundIndex,
                  matchIndex
                }
              });
            }
          }
        }
        if (gp.buttons[16]) lastButtonStateRef.current[16] = gp.buttons[16].pressed;

        // RB (Index 5) - Announce Both
        if (gp.buttons[5].pressed && !lastButtonStateRef.current[5] && activeTabRef.current === 'bracket') {
          if (selectedMatchIdRef.current !== null) {
            let match = null;
            for (const round of bracketDataRef.current) {
              match = round.matches.find((m: any) => m.id === selectedMatchIdRef.current);
              if (match) break;
            }
            if (match) {
              announce(match.p1.gym, match.p1.name, '홍');
              announce(match.p2.gym, match.p2.name, '청');
            }
          }
        }
        lastButtonStateRef.current[5] = gp.buttons[5].pressed;

        // LT (Index 6) - Announce Top (Red)
        if (gp.buttons[6].pressed && !lastButtonStateRef.current[6] && activeTabRef.current === 'bracket') {
          if (selectedMatchIdRef.current !== null) {
            let match = null;
            for (const round of bracketDataRef.current) {
              match = round.matches.find((m: any) => m.id === selectedMatchIdRef.current);
              if (match) break;
            }
            if (match) {
              const nextCount = (callCountRef.current[`${match.id}_p1`] || 0) + 1;
              callCountRef.current[`${match.id}_p1`] = nextCount;
              setCallCounts(prev => ({ ...prev, [`${match.id}_p1`]: nextCount }));
              if (nextCount <= 3) {
                announce(match.p1.gym, match.p1.name, '홍', nextCount);
              } else {
                announce(match.p1.gym, match.p1.name, '홍');
                const utterance = new SpeechSynthesisUtterance("실격입니다.");
                utterance.lang = 'ko-KR';
                window.speechSynthesis.speak(utterance);
                callCountRef.current[`${match.id}_p1`] = 0;
                setCallCounts(prev => ({ ...prev, [`${match.id}_p1`]: 0 }));
                handleStatusChangeRef.current(match.p1.id, 'fail');
              }
            }
          }
        }
        lastButtonStateRef.current[6] = gp.buttons[6].pressed;

        // RT (Index 7) - Announce Bottom (Blue)
        if (gp.buttons[7].pressed && !lastButtonStateRef.current[7] && activeTabRef.current === 'bracket') {
          if (selectedMatchIdRef.current !== null) {
            let match = null;
            for (const round of bracketDataRef.current) {
              match = round.matches.find((m: any) => m.id === selectedMatchIdRef.current);
              if (match) break;
            }
            if (match) {
              const nextCount = (callCountRef.current[`${match.id}_p2`] || 0) + 1;
              callCountRef.current[`${match.id}_p2`] = nextCount;
              setCallCounts(prev => ({ ...prev, [`${match.id}_p2`]: nextCount }));
              if (nextCount <= 3) {
                announce(match.p2.gym, match.p2.name, '청', nextCount);
              } else {
                announce(match.p2.gym, match.p2.name, '청');
                const utterance = new SpeechSynthesisUtterance("실격입니다.");
                utterance.lang = 'ko-KR';
                window.speechSynthesis.speak(utterance);
                callCountRef.current[`${match.id}_p2`] = 0;
                setCallCounts(prev => ({ ...prev, [`${match.id}_p2`]: 0 }));
                handleStatusChangeRef.current(match.p2.id, 'fail');
              }
            }
          }
        }
        lastButtonStateRef.current[7] = gp.buttons[7].pressed;

        // Button X (Index 2) - Retest
        if (gp.buttons[2].pressed && !lastButtonStateRef.current[2]) {
          if (selectedParticipantIdRef.current !== null) {
            handleStatusChangeRef.current(selectedParticipantIdRef.current, 'retest');
          }
        }
        lastButtonStateRef.current[2] = gp.buttons[2].pressed;

        // Button Y (Index 3) - Absent
        if (gp.buttons[3].pressed && !lastButtonStateRef.current[3]) {
          if (selectedParticipantIdRef.current !== null) {
            handleStatusChangeRef.current(selectedParticipantIdRef.current, 'absent');
          }
        }
        lastButtonStateRef.current[3] = gp.buttons[3].pressed;

        // Right Joystick Vertical (Axis 3) - Selection
        const axisY = gp.axes[3];
        if (Math.abs(axisY) > 0.5) {
          if (Math.abs(axisY - lastAxisStateRef.current[3]) > 0.5) {
            const currentParticipants = filteredParticipantsRef.current;
            const currentIndex = currentParticipants.findIndex(p => p.id === selectedParticipantIdRef.current);
            
            let nextIndex = currentIndex;
            if (axisY > 0.5) { // Down
              nextIndex = Math.min(currentIndex + 1, currentParticipants.length - 1);
            } else if (axisY < -0.5) { // Up
              nextIndex = Math.max(currentIndex - 1, 0);
            }
            
            if (nextIndex !== currentIndex && nextIndex >= 0) {
              setSelectedParticipantId(currentParticipants[nextIndex].id);
            }
          }
        }
        lastAxisStateRef.current[3] = axisY;
      }
      animationFrameId = requestAnimationFrame(checkGamepad);
    };

    checkGamepad();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const stats = useMemo(() => {
    return {
      total: participants.length,
      checked: participants.filter(p => p.status !== 'pending').length,
      pass: participants.filter(p => p.status === 'pass').length,
      fail: participants.filter(p => p.status === 'fail').length,
      absent: participants.filter(p => p.status === 'absent').length,
      retest: participants.filter(p => p.status === 'retest').length,
    };
  }, [participants]);

  // Styles
  const styles = {
    container: {
      padding: '20px', color: '#e0e0e0', background: '#121212', height: '100vh', 
      fontFamily: '"Noto Sans KR", sans-serif', display: 'flex', flexDirection: 'column' as const,
      overflow: 'hidden' // Prevent body scroll, force internal scroll
    },
    header: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px',
      borderBottom: '2px solid #333', paddingBottom: '15px'
    },
    title: {
      fontSize: '2rem', fontWeight: 'bold', color: '#FFD700', margin: 0
    },
    tabBar: {
      display: 'flex', gap: '10px', marginBottom: '20px'
    },
    tab: (isActive: boolean) => ({
      padding: '10px 20px', cursor: 'pointer', borderRadius: '8px 8px 0 0',
      background: isActive ? '#1e1e1e' : '#333',
      color: isActive ? '#FFD700' : '#aaa',
      borderTop: isActive ? '1px solid #333' : 'none',
      borderLeft: isActive ? '1px solid #333' : 'none',
      borderRight: isActive ? '1px solid #333' : 'none',
      borderBottom: isActive ? 'none' : '1px solid #333',
      fontWeight: isActive ? 'bold' : 'normal' as const,
      fontSize: '1.1rem'
    }),
    statsBar: {
      display: 'flex', gap: '20px', background: '#1e1e1e', padding: '15px', borderRadius: '8px',
      marginBottom: '20px', border: '1px solid #333'
    },
    statItem: {
      display: 'flex', flexDirection: 'column' as const, alignItems: 'center', minWidth: '80px'
    },
    statLabel: { fontSize: '0.8rem', color: '#888', marginBottom: '5px' },
    statValue: { fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' },
    
    controls: {
      display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' as const
    },
    select: {
      padding: '10px', background: '#222', color: 'white', border: '1px solid #444', borderRadius: '4px',
      fontSize: '1rem'
    },
    input: {
      padding: '10px', background: '#222', color: 'white', border: '1px solid #444', borderRadius: '4px',
      fontSize: '1rem', flex: 1
    },
    
    tableContainer: {
      flex: 1, overflowY: 'auto' as const, background: '#1e1e1e', borderRadius: '8px', border: '1px solid #333',
      position: 'relative' as const // For sticky header context
    },
    table: {
      width: '100%', borderCollapse: 'collapse' as const, minWidth: '800px'
    },
    th: {
      background: '#2a2a2a', padding: '12px', textAlign: 'left' as const, position: 'sticky' as const, top: 0,
      borderBottom: '2px solid #444', color: '#aaa', fontSize: '0.9rem'
    },
    td: {
      padding: '12px', borderBottom: '1px solid #333', color: '#ddd'
    },
    statusBtn: {
      padding: '5px 10px', borderRadius: '4px', 
      borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
      cursor: 'pointer',
      fontWeight: 'bold', fontSize: '0.85rem', marginRight: '5px'
    },
    subActionBtn: {
      padding: '5px', fontSize: '0.9rem', background: '#333', color: '#ccc', cursor: 'pointer', border: '1px solid #555', borderRadius: '4px'
    },
    
    // Bracket Styles
    bracketContainer: {
      flex: 1, overflow: 'auto' as const, background: '#1e1e1e', borderRadius: '8px', border: '1px solid #333',
      padding: '20px', display: 'flex', gap: '40px'
    },
    roundColumn: {
      display: 'flex', flexDirection: 'column' as const, gap: '20px', minWidth: '250px'
    },
    roundTitle: {
      textAlign: 'center' as const, color: '#FFD700', marginBottom: '10px', fontWeight: 'bold',
      borderBottom: '1px solid #444', paddingBottom: '5px'
    },
    matchCard: {
      background: '#2a2a2a', border: '1px solid #444', borderRadius: '6px', padding: '10px',
      display: 'flex', flexDirection: 'column' as const, gap: '5px', position: 'relative' as const
    },
    playerRow: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '5px', borderRadius: '4px', background: '#333'
    },
    byeText: { color: '#666', fontStyle: 'italic' }
  };

  const getStatusColor = (status: ParticipantStatus) => {
    switch (status) {
      case 'pass': return '#4caf50';
      case 'fail': return '#f44336';
      case 'absent': return '#ff9800';
      default: return '#555';
    }
  };

  const resetClicksRef = useRef<number[]>([]);

  const handleReset = () => {
    const now = Date.now();
    // Add current timestamp
    resetClicksRef.current.push(now);
    
    // Keep only last 3 clicks
    if (resetClicksRef.current.length > 3) {
      resetClicksRef.current.shift();
    }

    // Check if we have 3 clicks and the time difference between first and last is <= 700ms
    if (resetClicksRef.current.length === 3) {
      const firstClick = resetClicksRef.current[0];
      if (now - firstClick <= 700) {
        // Trigger reset
        localStorage.removeItem('weighInParticipants');
        localStorage.removeItem('currentBracket');
        localStorage.removeItem('scannedAthleteIds');
        localStorage.removeItem('scannerLogs');
        
        const allCandidates = generateCandidates();
        // Shuffle and pick random count between 600 and 632
        const count = Math.floor(Math.random() * (632 - 600 + 1)) + 600;
        const shuffled = allCandidates.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, count).sort((a, b) => a.id - b.id);
        
        setParticipants(selected);
        localStorage.setItem('weighInParticipants', JSON.stringify(selected));
        setBracketData([]);
        setScannedAthleteIds([]);
        
        // Clear clicks so it doesn't trigger again immediately
        resetClicksRef.current = [];
        
        // Optional: Provide subtle feedback or just refresh
        // alert('선수 데이터가 초기화되었습니다.'); // Removed as per "don't display warning message" request, assuming silent reset or minimal feedback is desired.
        // However, user said "warning message", usually meaning the confirmation dialog. 
        // I'll add a small console log or just let the UI update be the feedback.
        console.log('Reset triggered');
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button 
          onClick={() => navigate('/')} 
          style={{ padding: '8px 16px', cursor: 'pointer', background: '#333', color: 'white', border: '1px solid #555', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          🏠 메인으로
        </button>
        <h1 style={styles.title}>제1회 전국 합기도 선수권대회</h1>
        <button 
          onClick={handleReset}
          style={{ padding: '8px 16px', cursor: 'pointer', background: '#d32f2f', color: 'white', 
            borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none',
            borderRadius: '4px', fontWeight: 'bold' }}
        >
          ⚠️ 선수 초기화
        </button>
      </div>

      <div style={styles.tabBar}>
        <div 
          style={styles.tab(activeTab === 'weigh-in')} 
          onClick={() => setActiveTab('weigh-in')}
        >
          계체 확인 (Weigh-in)
        </div>
        <div 
          style={styles.tab(activeTab === 'bracket')} 
          onClick={() => setActiveTab('bracket')}
        >
          대진표 (Bracket)
        </div>
      </div>
      <AddParticipantModal />

      {activeTab === 'weigh-in' ? (
        <>
          <div style={styles.statsBar}>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>총 인원</span>
              <span style={styles.statValue}>{stats.total}</span>
            </div>
            <div style={{ width: '1px', background: '#444' }}></div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>계체 완료</span>
              <span style={{ ...styles.statValue, color: '#fff' }}>{stats.checked}</span>
            </div>
            <div style={{ width: '1px', background: '#444' }}></div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>통과 (Pass)</span>
              <span style={{ ...styles.statValue, color: '#4caf50' }}>{stats.pass}</span>
            </div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>실격 (Fail)</span>
              <span style={{ ...styles.statValue, color: '#f44336' }}>{stats.fail}</span>
            </div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>불참 (Absent)</span>
              <span style={{ ...styles.statValue, color: '#ff9800' }}>{stats.absent}</span>
            </div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>재측정 (Retest)</span>
              <span style={{ ...styles.statValue, color: '#2196f3' }}>{stats.retest}</span>
            </div>
          </div>

          <div style={styles.controls}>
            <button onClick={generateWeightsForAll} style={{ ...styles.statusBtn, background: '#FFD700', color: '#000', padding: '10px 20px' }}>
              랜덤 몸무게 생성
            </button>
            <select 
              value={filterDivision || ''} 
              onChange={(e) => setFilterDivision(e.target.value)}
              style={styles.select}
            >
              <option value="all">전체 부별 (All Divisions)</option>
              {DIVISIONS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>

            <select 
              value={selectedStatus || ''} 
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={styles.select}
            >
              <option value="all">전체 상태 (All Status)</option>
              <option value="pending">대기 (Pending)</option>
              <option value="retest">재측정 (Retest)</option>
              <option value="pass">통과 (Pass)</option>
              <option value="fail">실격 (Fail)</option>
              <option value="absent">불참 (Absent)</option>
            </select>

            <input 
              type="text" 
              placeholder="이름 또는 소속 검색..." 
              value={searchTerm || ''}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.input}
            />
            <button onClick={() => setIsAddModalOpen(true)} style={{ ...styles.statusBtn, background: '#2196f3', color: 'white', padding: '10px 20px' }}>
              + 선수 추가
            </button>
            <div style={{ marginTop: '10px', color: '#aaa', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span>🎮 컨트롤러:</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#4caf50', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>A</span> 통과</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#f44336', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>B</span> 실격</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#2196f3', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>X</span> 재측정</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#ff9800', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>Y</span> 불참</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#555', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>↕</span> 선택</span>
            </div>
          </div>

          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={{ ...styles.th, width: '60px', textAlign: 'center' }}>No.</th>
                  <th style={{ ...styles.th, width: '60px', textAlign: 'center' }}>바코드</th>
                  <th style={styles.th}>소속 (Affiliation)</th>
                  <th style={styles.th}>성명 (Name)</th>
                  <th style={{ ...styles.th, width: '60px' }}>성별</th>
                  <th style={styles.th}>부별 (Division)</th>
                  <th style={styles.th}>체급 (Weight Class)</th>
                  <th style={styles.th}>측정 몸무게 (Weight)</th>
                  <th style={{ ...styles.th, textAlign: 'center' }}>계체 결과 (Result)</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ padding: '30px', textAlign: 'center', color: '#666' }}>
                      검색 결과가 없습니다.
                    </td>
                  </tr>
                ) : (
                  filteredParticipants.map((p, index) => (
                    <tr 
                      key={p.id} 
                      onClick={() => setSelectedParticipantId(p.id === selectedParticipantId ? null : p.id)}
                      style={{ 
                        background: selectedParticipantId === p.id ? '#333' : (index % 2 === 0 ? 'transparent' : '#252525'),
                        cursor: 'pointer',
                        borderTop: selectedParticipantId === p.id ? '2px solid #FFD700' : 'none',
                        borderLeft: selectedParticipantId === p.id ? '2px solid #FFD700' : 'none',
                        borderRight: selectedParticipantId === p.id ? '2px solid #FFD700' : 'none',
                        borderBottom: selectedParticipantId === p.id ? '2px solid #FFD700' : 'none',
                        transition: 'background 0.2s'
                      }}
                    >
                      <td style={{ ...styles.td, textAlign: 'center', color: '#888' }}>{p.id}</td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>
                        {scannedAthleteIds.includes(p.id) ? (
                          <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>✓ 확인</span>
                        ) : (
                          <span style={{ color: '#f44336', fontSize: '0.8rem' }}>대기</span>
                        )}
                      </td>
                      <td style={styles.td}>{p.gym}</td>
                      <td style={{ ...styles.td, fontWeight: 'bold', fontSize: '1.1rem' }}>{p.name}</td>
                      <td style={styles.td}>
                        <span style={{ 
                          color: p.gender === '남' ? '#88f' : '#f88',
                          border: `1px solid ${p.gender === '남' ? '#44a' : '#a44'}`,
                          padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem'
                        }}>
                          {p.gender}
                        </span>
                      </td>
                      <td style={styles.td}>{p.division}</td>
                      <td style={{ ...styles.td, color: '#FFD700' }}>{p.weightClass}</td>
                      <td style={styles.td}>{p.measuredWeight || '-'}</td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '5px' }}>
                          <button 
                            onClick={() => handleStatusChange(p.id, 'retest')}
                            style={{ 
                              ...styles.statusBtn, 
                              background: p.status === 'retest' ? '#2196f3' : '#333',
                              color: p.status === 'retest' ? 'white' : '#888',
                              opacity: p.status !== 'pending' && p.status !== 'retest' ? 0.3 : 1
                            }}
                          >
                            재측정
                          </button>
                          <button 
                            onClick={() => handleStatusChange(p.id, 'pass')}
                            style={{ 
                              ...styles.statusBtn, 
                              background: p.status === 'pass' ? '#4caf50' : '#333',
                              color: p.status === 'pass' ? 'white' : '#888',
                              opacity: p.status !== 'pending' && p.status !== 'pass' ? 0.3 : 1
                            }}
                          >
                            통과
                          </button>
                          <button 
                            onClick={() => handleStatusChange(p.id, 'fail')}
                            style={{ 
                              ...styles.statusBtn, 
                              background: p.status === 'fail' ? '#f44336' : '#333',
                              color: p.status === 'fail' ? 'white' : '#888',
                              opacity: p.status !== 'pending' && p.status !== 'fail' ? 0.3 : 1
                            }}
                          >
                            실격
                          </button>
                          <button 
                            onClick={() => handleStatusChange(p.id, 'absent')}
                            style={{ 
                              ...styles.statusBtn, 
                              background: p.status === 'absent' ? '#ff9800' : '#333',
                              color: p.status === 'absent' ? 'white' : '#888',
                              opacity: p.status !== 'pending' && p.status !== 'absent' ? 0.3 : 1
                            }}
                          >
                            불참
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div style={styles.controls}>
            <select 
              value={bracketDivision || ''} 
              onChange={(e) => setBracketDivision(e.target.value)}
              style={styles.select}
            >
              {DIVISIONS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>

            <select 
              value={bracketWeight || ''} 
              onChange={(e) => setBracketWeight(e.target.value)}
              style={styles.select}
            >
              {DIVISIONS.find(d => d.name === bracketDivision)?.weights.map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
            <div style={{ marginTop: '10px', color: '#aaa', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span>🎮 컨트롤러:</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#555', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>Xbox Logo</span> 점수판</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#555', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>LT/RT</span> 호명</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#555', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>RB</span> 동시호명</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ background: '#555', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>↕</span> 선택</span>
            </div>
          </div>

          <div style={styles.bracketContainer}>
            {bracketData.length === 0 ? (
              <div style={{ margin: 'auto', color: '#888' }}>해당 체급에 참가자가 없습니다.</div>
            ) : (
              bracketData.map((round) => (
                <div key={round.roundNum} style={styles.roundColumn}>
                  <div style={styles.roundTitle}>{round.name}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'space-around', flex: 1 }}>
                    {round.matches
                      .map((match: any, index: number) => ({ match, originalIndex: index }))
                      .sort((a: any, b: any) => {
                        const aCompleted = !!a.match.winner;
                        const bCompleted = !!b.match.winner;
                        if (aCompleted === bCompleted) return 0;
                        return aCompleted ? 1 : -1;
                      })
                      .map(({ match, originalIndex }: any) => {
                        if (!match.p1 && !match.p2) return null;
                        return (
                      <div 
                        key={match.id} 
                        style={{
                          ...styles.matchCard, 
                          cursor: 'pointer',
                          opacity: match.winner ? 0.6 : 1,
                          background: match.winner ? '#222' : (selectedMatchId === match.id ? '#444' : styles.matchCard.background)
                        }}
                        onClick={() => {
                          setSelectedMatchId(match.id);
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', color: '#666', marginBottom: '2px' }}>Match {match.id}</div>
                        
                        {/* Player 1 */}
                        <div style={styles.playerRow}>
                          {match.p1 ? (
                            <>
                              <span style={{ 
                                fontWeight: 'bold', 
                                color: '#fff',
                                textDecoration: match.winner && match.winner.id !== match.p1.id ? 'line-through' : 'none',
                                opacity: match.winner && match.winner.id !== match.p1.id ? 0.5 : 1
                              }}>{match.p1.name}</span>
                              {callCounts[`${match.id}_p1`] > 0 && (
                                <span style={{ marginLeft: '5px', color: '#ff0000', fontSize: '0.8rem' }}>({callCounts[`${match.id}_p1`]}차)</span>
                              )}
                              <span style={{ fontSize: '0.8rem', color: '#aaa' }}>{match.p1.gym}</span>
                            </>
                          ) : (
                            <span style={styles.byeText}>부전승 (BYE)</span>
                          )}
                        </div>

                        {/* VS */}
                        <div style={{ textAlign: 'center', fontSize: '0.7rem', color: '#555' }}>VS</div>

                        {/* Player 2 */}
                        <div style={styles.playerRow}>
                          {match.p2 ? (
                            <>
                              <span style={{ 
                                fontWeight: 'bold', 
                                color: '#fff',
                                textDecoration: match.winner && match.winner.id !== match.p2.id ? 'line-through' : 'none',
                                opacity: match.winner && match.winner.id !== match.p2.id ? 0.5 : 1
                              }}>{match.p2.name}</span>
                              {callCounts[`${match.id}_p2`] > 0 && (
                                <span style={{ marginLeft: '5px', color: '#ff0000', fontSize: '0.8rem' }}>({callCounts[`${match.id}_p2`]}차)</span>
                              )}
                              <span style={{ fontSize: '0.8rem', color: '#aaa' }}>{match.p2.gym}</span>
                            </>
                          ) : (
                            <span style={styles.byeText}>부전승 (BYE)</span>
                          )}
                        </div>
                        {match.result && (
                          <div style={{ 
                            fontSize: '0.75rem', 
                            color: '#FFD700', 
                            textAlign: 'center', 
                            marginTop: '5px',
                            fontWeight: 'bold',
                            borderTop: '1px solid #333',
                            paddingTop: '3px'
                          }}>
                            {match.result}
                          </div>
                        )}
                      </div>
                    );
                    })}
                  </div>
                </div>
              ))
            )}
            {bracketData.length > 0 && bracketData[bracketData.length - 1].matches[0]?.winner && (
              <div style={styles.roundColumn}>
                <div style={styles.roundTitle}>🏆 최종 우승 🏆</div>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
                  <div style={{ 
                    ...styles.matchCard, 
                    background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                    color: '#000',
                    border: '2px solid #fff',
                    transform: 'scale(1.1)',
                    boxShadow: '0 0 20px rgba(255, 215, 0, 0.5)',
                    minWidth: '200px'
                  }}>
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
                        {bracketData[bracketData.length - 1].matches[0].winner.name}
                      </div>
                      <div style={{ fontSize: '1rem', opacity: 0.8 }}>
                        {bracketData[bracketData.length - 1].matches[0].winner.gym}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
