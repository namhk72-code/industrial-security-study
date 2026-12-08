const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const defaultSubjects=[
{name:"산업보안의 개념과 관리",topics:["산업보안 기본개념 및 중요성","산업기술·영업비밀 보호","산업보안 관리체계"]},
{name:"보안 관련 법률 및 제도",topics:["산업기술 보호 관련 법령","영업비밀·부정경쟁 관련 법령","개인정보·정보통신 관련 법령","보안 관련 제도 및 정책"]},
{name:"관리적 보안",topics:["보안정책 및 규정","보안조직·인력 관리","보안교육 및 보안문화","보안감사·위험관리"]},
{name:"물리적 보안",topics:["출입통제 및 시설보안","자산·문서·매체 관리","재난·환경·안전 관리"]},
{name:"기술적 보안",topics:["정보시스템 및 네트워크 보안","접근통제·암호·인증","악성코드·침해사고 대응","자료유출 방지 및 보안기술"]},
{name:"보안사고 대응 및 조사",topics:["사고 예방 및 탐지","사고 대응·복구","증거보전 및 사고조사"]}
];
const sampleQuestions=[
{ id:"s1",subject:"산업보안의 개념과 관리",text:"산업보안 활동의 기본적인 목적으로 가장 적절한 것은?",options:["기업의 모든 정보를 외부에 공개하는 것","산업자산과 핵심정보를 위협으로부터 보호하는 것","정보시스템의 사용을 전면 금지하는 것","보안사고 발생 후 책임자를 처벌하는 것"],answer:1,explain:"산업보안은 기술·경영정보 등 산업자산을 보호하고 유출·침해 위험을 예방·관리하는 활동입니다."},
{ id:"s2",subject:"보안 관련 법률 및 제도",text:"영업비밀로 보호받기 위한 요건에 해당하지 않는 것은?",options:["공공연히 알려져 있지 않을 것","독립된 경제적 가치를 가질 것","비밀로 관리될 것","특허청에 반드시 등록되어 있을 것"],answer:3,explain:"영업비밀은 비공지성, 경제적 유용성, 비밀관리성 요건을 충족해야 하며 특허 등록이 필수는 아닙니다."},
{ id:"s3",subject:"관리적 보안",text:"조직의 보안정책을 효과적으로 운영하기 위한 조치로 가장 적절한 것은?",options:["담당자 개인의 구두 지시에만 의존한다","보안책임과 절차를 문서화하고 주기적으로 검토한다","보안교육은 사고가 발생한 뒤에만 실시한다","모든 직원에게 동일한 시스템 권한을 부여한다"],answer:1,explain:"보안정책, 책임·권한, 절차를 문서화하고 변화에 따라 검토해야 일관된 보안관리가 가능합니다."},
{ id:"s4",subject:"물리적 보안",text:"중요 연구시설의 출입통제 운영으로 가장 적절한 것은?",options:["방문객은 별도 확인 없이 자유롭게 출입한다","출입권한을 업무상 필요에 따라 부여하고 기록을 관리한다","퇴직자의 출입카드는 계속 사용할 수 있도록 둔다","출입기록은 보안상 이유로 남기지 않는다"],answer:1,explain:"최소권한 원칙에 따라 출입권한을 부여하고 방문·출입기록을 관리하며 인사변동 시 권한을 회수해야 합니다."},
{ id:"s5",subject:"기술적 보안",text:"정보시스템 접근통제의 최소권한 원칙에 대한 설명으로 옳은 것은?",options:["모든 사용자에게 관리자 권한을 부여한다","업무 수행에 필요한 최소한의 권한만 부여한다","권한은 최초 부여 후 변경하지 않는다","공용 계정을 사용해 책임 추적을 단순화한다"],answer:1,explain:"최소권한 원칙은 사용자가 업무 수행에 필요한 범위 내에서만 권한을 갖도록 제한하는 원칙입니다."},
{ id:"s6",subject:"보안사고 대응 및 조사",text:"보안사고 발생 직후의 대응으로 가장 적절한 것은?",options:["관련 로그와 증거를 즉시 삭제한다","사고 범위를 파악하고 증거를 보전하며 확산을 차단한다","사실 확인 전에 외부에 추측성 내용을 공표한다","사고 시스템을 무조건 포맷한다"],answer:1,explain:"초기 대응은 확산 차단, 상황 파악, 증거 보전, 보고·협력 체계 가동을 중심으로 수행합니다."}
];
const KEY="industrialSecurityStudy_v1";
let state=load(),quizQueue=[],quizIndex=0,currentQuestion=null,answered=false;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function init(){state.subjects??=defaultSubjects;state.questions??=sampleQuestions;state.answers??={};state.logs??=[];state.memos??=[];state.examDate??="2027-05-15";$("#examDate").value=state.examDate;renderAll();registerSW()}
function toast(msg){let t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderAll(){renderDashboard();renderSubjects();renderQuestionFilters();renderWrong();renderMemos()}
function renderDashboard(){let total=state.subjects.reduce((a,s)=>a+s.topics.length,0),done=state.subjects.reduce((a,s)=>a+s.topics.filter(t=>state.done?.[s.name+"|"+t]).length,0);let pct=total?Math.round(done/total*100):0;$("#overall").textContent=pct+"%";$("#overallBar").style.width=pct+"%";let mins=state.logs.reduce((a,l)=>a+(+l.minutes||0),0);$("#totalHours").textContent=mins>=60?Math.floor(mins/60)+"시간 "+mins%60+"분":mins+"분";let vals=Object.values(state.answers);$("#accuracy").textContent=vals.length?Math.round(vals.filter(x=>x.correct).length/vals.length*100)+"%":"—";$("#quizCount").textContent=vals.length+"문제 풀이";let d=Math.ceil((new Date(state.examDate+"T00:00:00")-new Date(new Date().toDateString()))/86400000);$("#daysLeft").textContent=Number.isFinite(d)?Math.max(0,d):"—";$("#subjectSummary").innerHTML=state.subjects.map(s=>{let n=s.topics.filter(t=>state.done?.[s.name+"|"+t]).length,p=s.topics.length?Math.round(n/s.topics.length*100):0;return `<div class="subjectrow"><div class="subjecttop"><b>${esc(s.name)}</b><span>${n}/${s.topics.length} · ${p}%</span></div><div class="bar"><i style="width:${p}%"></i></div></div>`}).join("");$("#recentLogs").innerHTML=state.logs.length?state.logs.slice(-5).reverse().map(l=>`<div class="logitem"><b>${esc(l.date)}</b> · ${l.minutes}분 <div class="muted">${esc(l.note||"학습내용 미기재")}</div></div>`).join(""):'<div class="empty">아직 기록이 없습니다.</div>'}
function renderSubjects(){$("#subjects").innerHTML=state.subjects.map((s,i)=>{let done=s.topics.filter(t=>state.done?.[s.name+"|"+t]).length;return `<article class="panel"><div class="subjecttop"><b>${esc(s.name)}</b><span>${done}/${s.topics.length} 완료</span></div><div class="bar" style="margin-top:10px"><i style="width:${s.topics.length?done/s.topics.length*100:0}%"></i></div><div class="topiclist">${s.topics.map(t=>`<label class="topic"><input type="checkbox" data-sub="${esc(s.name)}" data-topic="${esc(t)}" ${state.done?.[s.name+"|"+t]?"checked":""}>${esc(t)}<button type="button" data-remove-topic="${i}|${esc(t)}" aria-label="항목 삭제">×</button></label>`).join("")}<form class="topicadd" data-index="${i}" style="display:flex;gap:7px;margin-top:6px"><input placeholder="세부 학습항목 추가" aria-label="세부 학습항목 추가"><button class="secondary">추가</button></form></div></article>`}).join("");$$("[data-sub]").forEach(el=>el.onchange=()=>{state.done??={};let k=el.dataset.sub+"|"+el.dataset.topic;if(el.checked)state.done[k]=true;else delete state.done[k];save();renderAll()});$$("[data-remove-topic]").forEach(b=>b.onclick=()=>{let [i,t]=b.dataset.removeTopic.split("|");state.subjects[+i].topics=state.subjects[+i].topics.filter(x=>x!==t);delete state.done?.[state.subjects[+i].name+"|"+t];save();renderAll()});$$(".topicadd").forEach(f=>f.onsubmit=e=>{e.preventDefault();let v=f.querySelector("input").value.trim(),s=state.subjects[+f.dataset.index];if(v&&!s.topics.includes(v)){s.topics.push(v);save();renderAll()}})}
function renderQuestionFilters(){let opts=state.subjects.map(s=>`<option>${esc(s.name)}</option>`).join("");$("#quizSubject").innerHTML='<option value="">전체 과목</option>'+opts;$("#qSubject").innerHTML=opts}
function renderWrong(){let items=Object.entries(state.answers).filter(([id,a])=>!a.correct&&!a.reviewed).map(([id,a])=>state.questions.find(q=>q.id===id)).filter(Boolean);$("#wrongList").innerHTML=items.length?items.map(q=>`<article class="panel wrongitem"><small>${esc(q.subject)}</small><p><b>${esc(q.text)}</b></p><div class="muted">정답: ${esc(q.options[q.answer])}</div><p>${esc(q.explain||"해설 없음")}</p><button class="secondary" data-review="${q.id}">복습 완료</button> <button class="textbtn" data-practice="${q.id}">다시 풀기</button></article>`).join(""):'<div class="panel empty">현재 오답노트가 비어 있습니다. 문제를 풀면 틀린 문제가 자동으로 저장됩니다.</div>';$$("[data-review]").forEach(b=>b.onclick=()=>{state.answers[b.dataset.review].reviewed=true;save();renderWrong();toast("복습 완료로 표시했습니다.")});$$("[data-practice]").forEach(b=>b.onclick=()=>{quizQueue=[b.dataset.practice];quizIndex=0;showQuestion();go("quiz")})}
function renderMemos(){$("#memoList").innerHTML=state.memos.length?state.memos.slice().reverse().map((m,i)=>`<article class="panel memoitem"><div class="panelhead"><b>${esc(m.title)}</b><button class="textbtn" data-delmemo="${state.memos.length-1-i}">삭제</button></div><small>${esc(m.date)}</small><p>${esc(m.body)}</p></article>`).join(""):'<div class="empty">저장된 메모가 없습니다.</div>';$$("[data-delmemo]").forEach(b=>b.onclick=()=>{state.memos.splice(+b.dataset.delmemo,1);save();renderMemos()})}
function go(page){$$(".page").forEach(p=>p.classList.toggle("active",p.id===page));$$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.page===page));window.scrollTo({top:0,behavior:"smooth"})}
$$(".tab").forEach(b=>b.onclick=()=>go(b.dataset.page));$$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
$("#examDate").onchange=e=>{state.examDate=e.target.value;save();renderDashboard()};
$("#saveToday").onclick=()=>{let minutes=+$("#todayMinutes").value,note=$("#todayNote").value.trim();if(!minutes&&!note){toast("학습시간 또는 내용을 입력하세요.");return}state.logs.push({date:new Date().toLocaleDateString("ko-KR"),minutes,note});save();$("#todayMinutes").value="";$("#todayNote").value="";$("#todaySaved").textContent="오늘 학습기록을 저장했습니다.";renderDashboard();toast("학습기록 저장 완료")};
$("#addSubject").onsubmit=e=>{e.preventDefault();let v=$("#newSubject").value.trim();if(v){state.subjects.push({name:v,topics:[]});$("#newSubject").value="";save();renderAll()}};
$("#startQuiz").onclick=()=>{let sub=$("#quizSubject").value,mode=$("#quizMode").value;quizQueue=state.questions.filter(q=>(!sub||q.subject===sub)&&(mode==="all"||(mode==="unseen"&&!state.answers[q.id])||(mode==="wrong"&&state.answers[q.id]?.correct===false))).map(q=>q.id);quizQueue.sort(()=>Math.random()-.5);quizIndex=0;showQuestion()};
function showQuestion(){let qid=quizQueue[quizIndex];currentQuestion=state.questions.find(q=>q.id===qid);answered=false;if(!currentQuestion){$("#quizArea").innerHTML='<div class="empty">선택한 조건에 해당하는 문제가 없습니다. 문제를 등록하거나 다른 조건을 선택하세요.</div>';return}let q=currentQuestion;$("#quizArea").innerHTML=`<div class="panelhead"><span class="muted">${esc(q.subject)}</span><span class="muted">${quizIndex+1} / ${quizQueue.length}</span></div><div class="question">${esc(q.text)}</div><div id="choices">${q.options.map((o,i)=>`<label class="choice"><input type="radio" name="answer" value="${i}"><span>${"①②③④"[i]} ${esc(o)}</span></label>`).join("")}</div><div class="quizactions"><button class="primary" id="checkAnswer">정답 확인</button></div><div id="feedback"></div>`;$("#checkAnswer").onclick=checkAnswer}
function checkAnswer(){if(answered)return;let sel=$('input[name="answer"]:checked');if(!sel){toast("답을 선택하세요.");return}answered=true;let q=currentQuestion,chosen=+sel.value,correct=chosen===q.answer;state.answers[q.id]={correct,chosen,reviewed:false,date:new Date().toISOString()};save();$$(".choice").forEach((el,i)=>{if(i===q.answer)el.classList.add("correct");if(i===chosen&&!correct)el.classList.add("incorrect")});$("#feedback").innerHTML=`<div class="feedback ${correct?"good":"bad"}"><b>${correct?"정답입니다!":"오답입니다."}</b><br>정답: ${"①②③④"[q.answer]} ${esc(q.options[q.answer])}<br>${esc(q.explain||"등록된 해설이 없습니다.")}</div><div class="quizactions"><button class="secondary" id="finishQuiz">그만 풀기</button><button class="primary" id="nextQuestion">${quizIndex+1===quizQueue.length?"풀이 종료":"다음 문제 →"}</button></div>`;$("#finishQuiz").onclick=()=>{renderAll();$("#quizArea").innerHTML='<div class="empty">풀이를 종료했습니다. 대시보드에서 결과를 확인하세요.</div>'};$("#nextQuestion").onclick=()=>{quizIndex++;if(quizIndex<quizQueue.length)showQuestion();else{$("#quizArea").innerHTML=`<div class="empty"><b>문제풀이 완료!</b><br>${quizQueue.length}문제를 풀었습니다.<br><button class="primary" onclick="go('dashboard')">학습현황 보기</button></div>`;renderAll()}};renderDashboard()}
$("#addQuestionBtn").onclick=()=>{$("#optionInputs").innerHTML=[0,1,2,3].map(i=>`<label>보기 ${"①②③④"[i]}<input class="qopt" required placeholder="선택지 ${i+1}"></label>`).join("");$("#questionDialog").showModal()};
$("#questionForm").onsubmit=e=>{e.preventDefault();let q={id:"q"+Date.now(),subject:$("#qSubject").value,text:$("#qText").value.trim(),options:$$(".qopt").map(x=>x.value.trim()),answer:+$("#qAnswer").value,explain:$("#qExplain").value.trim()};state.questions.push(q);save();$("#questionDialog").close();e.target.reset();renderQuestionFilters();toast("문제를 등록했습니다.")};
$("#exportQuestions").onclick=()=>download("industrial-security-questions.json",JSON.stringify(state.questions,null,2),"application/json");
$("#importQuestions").onchange=async e=>{try{let a=JSON.parse(await e.target.files[0].text());if(!Array.isArray(a)||!a.every(q=>q.text&&Array.isArray(q.options)&&q.options.length===4))throw Error();state.questions.push(...a.map(q=>({...q,id:"imp"+Date.now()+Math.random()})));save();renderQuestionFilters();toast("문제를 가져왔습니다.")}catch{toast("올바른 문제 JSON 파일이 아닙니다.")}e.target.value=""};
$("#clearWrong").onclick=()=>{if(confirm("오답 기록을 초기화할까요? 전체 풀이기록에서 오답만 제거됩니다.")){Object.keys(state.answers).forEach(k=>{if(!state.answers[k].correct)delete state.answers[k]});save();renderWrong();renderDashboard()}};
$("#memoForm").onsubmit=e=>{e.preventDefault();state.memos.push({title:$("#memoTitle").value.trim(),body:$("#memoBody").value.trim(),date:new Date().toLocaleDateString("ko-KR")});save();e.target.reset();renderMemos();toast("메모를 저장했습니다.")};
function download(name,data,type){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
$("#backupBtn").onclick=()=>download("산업보안관리사_학습백업.json",JSON.stringify(state,null,2),"application/json");
$("#restoreFile").onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());if(!d.subjects||!d.questions)throw Error();if(confirm("현재 학습 데이터를 백업 파일 내용으로 바꿀까요?")){state=d;save();init();toast("백업을 복원했습니다.")}}catch{toast("백업 파일을 읽을 수 없습니다.")}e.target.value=""};
let installPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#installBtn").hidden=false});$("#installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#installBtn").hidden=true}else toast("브라우저 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 선택하세요.")};
async function loadQuestions() {
  try {
    const response = await fetch("./data/questions.json");

    if (!response.ok) {
      throw new Error("questions.json 읽기 실패");
    }

    const questions = await response.json();

    if (questions.length > 0) {
      state.questions = questions;

      renderQuestionFilters();
      renderAll();

      console.log(
        `${questions.length}개의 문제를 불러왔습니다.`
      );
    }
  } catch (err) {
    console.error(err);
  }
}
async function registerSW(){if("serviceWorker"in navigator&&location.protocol.startsWith("http")){try{await navigator.serviceWorker.register("./sw.js")}catch(e){console.log("SW registration unavailable",e)}}}
init(loadQuestions(););
async function loadQuestions() {
  const res = await fetch('./data/questions.json');
  state.questions = await res.json();
}
