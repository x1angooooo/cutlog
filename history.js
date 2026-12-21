// Calendar, period analysis and body measurements. Local production data.
const BODY_KEY="cutlog-v1-body";
const BODY_FIELDS=[
  ["weight","bodyWeight","體重","kg"],
  ["skeletal_muscle","bodyMuscle","骨骼肌重","kg"],
  ["body_fat","bodyFat","體脂率","%"],
  ["body_fat_mass","bodyFatMass","體脂肪重","kg"],
  ["waist","bodyWaist","腰圍","cm"]
];
const DIET_FIELDS={calories:{label:"熱量",unit:"kcal"},protein:{label:"蛋白質",unit:"g"},carbs:{label:"碳水",unit:"g"},fat:{label:"脂肪",unit:"g"},price:{label:"花費",unit:"元"}};
const chartWindows={diet:null,body:null};
let historySelectedDate="",historyMonth="",historyMode="calendar",dietDays=30,bodyDays=30,bodyMetric="weight",bodyEntries=[],bodyEditingDate=null;
const byHistoryId=id=>document.getElementById(id);
const hFormat=(v,digits=1)=>Number.isFinite(v)?Number(v.toFixed(digits)).toLocaleString("zh-TW",{maximumFractionDigits:digits}):"—";
function dateValue(date){
  const d=new Date(date+"T12:00:00");
  return Number.isFinite(d.getTime())?d:null;
}
function localDateString(d){
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function shiftedDate(date,n){const d=dateValue(date);d.setDate(d.getDate()+n);return localDateString(d);}
function isDateString(date){return typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&dateValue(date)!==null&&localDateString(dateValue(date))===date;}
function monthText(date){return date.slice(0,4)+" 年 "+Number(date.slice(5,7))+" 月";}
function shortDate(date){return Number(date.slice(5,7))+"/"+Number(date.slice(8,10));}
function bodyField(key){return BODY_FIELDS.find(f=>f[0]===key);}
function validBodyValue(key,v){return Number.isFinite(v)&&(key==="body_fat"||key==="body_fat_mass"?v>=0:v>0)&&(key!=="body_fat"||v<=100);}
function normalizeBodyImport(input,fallbackDate){
  let source=input.trim();
  let fenced=source.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  let raw;
  try{raw=JSON.parse(fenced?fenced[1]:source);}catch{throw new Error("請貼上完整的身體數據 JSON。");}
  if(!raw||typeof raw!=="object"||Array.isArray(raw))throw new Error("每次請匯入一筆測量。");
  const aliases={weight:["weight","weight_kg"],skeletal_muscle:["skeletal_muscle","skeletal_muscle_kg","skeletal_muscle_mass"],body_fat:["body_fat","body_fat_percentage","body_fat_rate","body_fat_pct"],body_fat_mass:["body_fat_mass","body_fat_mass_kg","fat_mass"],waist:["waist","waist_cm"]};
  let date=raw.date??fallbackDate;
  if(!isDateString(date))throw new Error("日期請用 YYYY-MM-DD 格式。");
  if(date>getTodayDate())throw new Error("測量日期不能晚於今天。");
  let entry={date};
  for(const [key,,label] of BODY_FIELDS){
    const field=aliases[key].find(k=>raw[k]!==undefined);
    const value=field?raw[field]:null;
    if(value!=null&&!validBodyValue(key,value))throw new Error(label+"數值格式不正確。未知時請填 null。");
    entry[key]=value??null;
  }
  if(!BODY_FIELDS.some(([key])=>entry[key]!==null))throw new Error("至少需要一項測量數據。");
  return entry;
}
function saveBodyEntries(){localStorage.setItem(BODY_KEY,JSON.stringify(bodyEntries));}
function loadBodyEntries(){
  try{const parsed=JSON.parse(localStorage.getItem(BODY_KEY));bodyEntries=Array.isArray(parsed)?parsed.filter(x=>x&&isDateString(x.date)):[];}catch{bodyEntries=[];}
}
function initHistoryWorkspace(){
  historySelectedDate=getTodayDate();
  historyMonth=historySelectedDate.slice(0,7)+"-01";
  loadBodyEntries();
  document.querySelectorAll("[data-history-tab]").forEach(el=>el.addEventListener("click",()=>showHistoryMode(el.dataset.historyTab)));
  byHistoryId("monthPrev").addEventListener("click",()=>changeHistoryMonth(-1));
  byHistoryId("monthNext").addEventListener("click",()=>changeHistoryMonth(1));
  byHistoryId("dietMetric").addEventListener("change",renderTrends);
  byHistoryId("dietPeriods").querySelectorAll("button").forEach(el=>el.addEventListener("click",()=>{dietDays=el.dataset.days==="all"?"all":Number(el.dataset.days);chartWindows.diet=null;renderTrends();}));
  byHistoryId("bodyPeriods").querySelectorAll("button").forEach(el=>el.addEventListener("click",()=>{bodyDays=el.dataset.days==="all"?"all":Number(el.dataset.days);chartWindows.body=null;renderBody();}));
  byHistoryId("bodyMetricButtons").querySelectorAll("button").forEach(el=>el.addEventListener("click",()=>{bodyMetric=el.dataset.metric;renderBody();}));
  byHistoryId("addBody").addEventListener("click",()=>openBodyForm(getTodayDate()));
  byHistoryId("closeBodyForm").addEventListener("click",closeBodyForm);
  byHistoryId("pasteBody").addEventListener("click",pasteBodyMeasurement);
  byHistoryId("importBody").addEventListener("click",()=>importBodyMeasurement(byHistoryId("bodyJson").value));
  byHistoryId("bodyJson").addEventListener("paste",e=>{
    const source=e.clipboardData?.getData("text/plain");
    if(source){e.preventDefault();byHistoryId("bodyJson").value=source;importBodyMeasurement(source);}
  });
  byHistoryId("saveBody").addEventListener("click",saveBodyMeasurement);
  initChartZoom("diet");initChartZoom("body");
}
function showHistoryMode(mode){
  historyMode=mode;
  document.querySelectorAll("[data-history-tab]").forEach(el=>{
    let active=el.dataset.historyTab===mode;el.classList.toggle("active",active);el.setAttribute("aria-selected",String(active));
  });
  document.querySelectorAll("[data-history-pane]").forEach(el=>el.classList.toggle("hidden",el.dataset.historyPane!==mode));
  renderHistoryWorkspace();
}
function renderHistoryWorkspace(){
  if(!historySelectedDate)return;
  renderCalendar();
  if(historyMode==="trends")renderTrends();
  if(historyMode==="body")renderBody();
}
function changeHistoryMonth(delta){
  const d=dateValue(historyMonth);d.setMonth(d.getMonth()+delta);
  historyMonth=localDateString(d);
  historySelectedDate=historyMonth.slice(0,7)===getTodayDate().slice(0,7)?getTodayDate():historyMonth;
  renderCalendar();
}
function renderCalendar(){
  const d=dateValue(historyMonth),year=d.getFullYear(),month=d.getMonth(),first=(new Date(year,month,1).getDay()+6)%7,days=new Date(year,month+1,0).getDate();
  byHistoryId("calendarMonth").textContent=monthText(historyMonth);
  const mealDays=new Set(meals.map(m=>m.date)),bodyDaysSet=new Set(bodyEntries.map(m=>m.date));
  let html=["一","二","三","四","五","六","日"].map(w=>'<div class="calendar-weekday">'+w+'</div>').join("");
  html+='<div class="calendar-blank"></div>'.repeat(first);
  for(let n=1;n<=days;n++){
    const date=historyMonth.slice(0,7)+"-"+String(n).padStart(2,"0");
    const hasTraining=!!activityForDate(date).training?.length;
    const hasMeal=mealDays.has(date),hasBody=bodyDaysSet.has(date),active=date===historySelectedDate,isToday=date===getTodayDate();
    html+='<button type="button" class="calendar-day'+(active?' selected':'')+(isToday?' today':'')+'" data-date="'+date+'" aria-label="'+date+(hasMeal?' 有飲食紀錄':'')+(hasBody?' 有身體測量':'')+(hasTraining?' 有健身紀錄':'')+'" aria-pressed="'+active+'"><span>'+n+'</span><span class="cal-dots">'+(hasMeal?'<i class="meal-dot"></i>':'')+(hasBody?'<i class="body-dot"></i>':'')+(hasTraining?'<i class="training-dot"></i>':'')+'</span></button>';
  }
  byHistoryId("calendarGrid").innerHTML=html;
  byHistoryId("calendarGrid").querySelectorAll("button").forEach(el=>el.addEventListener("click",()=>{historySelectedDate=el.dataset.date;renderCalendar();}));
  renderHistoryDay();
}
function renderHistoryDay(){
  const date=historySelectedDate,dayMeals=meals.filter(m=>m.date===date),body=bodyEntries.find(e=>e.date===date),total=getNutritionTotals(dayMeals);
  const priced=dayMeals.filter(m=>Number.isFinite(m.price)&&m.price>0);
  const spend=priced.reduce((n,m)=>n+m.price,0);
  let foodHTML=dayMeals.length?'<div class="history-day-stats"><div><small>熱量</small><strong>'+hFormat(total.calories,0)+'</strong><span> kcal</span></div><div><small>蛋白質</small><strong>'+hFormat(total.protein)+'</strong><span> g</span></div><div><small>碳水</small><strong>'+hFormat(total.carbs)+'</strong><span> g</span></div><div><small>脂肪</small><strong>'+hFormat(total.fat)+'</strong><span> g</span></div></div><div class="history-detail-sub">'+escapeHTML(formatNutrientDetails(total))+'</div><div class="history-foods">'+dayMeals.map(m=>'<div class="history-food"><span>'+escapeHTML(m.name)+'</span><span>'+hFormat(Number(m.calories),0)+' kcal'+(Number.isFinite(m.price)&&m.price>0?'<br><small>'+priceText(m)+' · CP '+cpText(mealCP(m))+'</small>':'')+'</span></div>').join("")+'</div>':'<p class="history-note no-margin">這天沒有飲食紀錄</p>';
  let bodyHTML=body?'<div class="day-body-values">'+BODY_FIELDS.filter(([key])=>Number.isFinite(body[key])).slice(0,4).map(([key,,label,u])=>'<span>'+label+' <b>'+hFormat(body[key])+u+'</b></span>').join("")+'</div>':'<p class="history-note no-margin">這天沒有身體測量</p>';
  byHistoryId("historyList").innerHTML='<section class="insight-card selected-day"><div class="analysis-tools within-card"><h3>'+escapeHTML(date)+'</h3><span class="history-note no-margin">'+(priced.length?'花費 NT$ '+hFormat(spend):'')+'</span></div>'+foodHTML+'<div class="history-day-actions"><button type="button" class="history-secondary" id="openHistoryDay">'+(dayMeals.length?'查看／編輯餐點':'新增餐點')+'</button>'+(dayMeals.length?'<button type="button" class="history-quiet history-day-delete" id="deleteCalendarDay">刪除餐點</button>':'')+'</div></section><section class="insight-card selected-day"><div class="analysis-tools within-card"><h3>身體數據</h3><button type="button" class="history-quiet" id="calendarBodyButton">'+(body?'編輯':'＋ 新增')+'</button></div>'+bodyHTML+'</section>';
  byHistoryId("historyList").insertAdjacentHTML("beforeend",renderHistoryActivity(date));
  byHistoryId("editHistoryActivity")?.addEventListener("click",()=>{todayTab.click();selectLogDate(date);byHistoryId("dailyActivity").scrollIntoView({block:"center",behavior:"smooth"});});
  byHistoryId("openHistoryDay").addEventListener("click",()=>{todayTab.click();selectLogDate(date);});
  byHistoryId("deleteCalendarDay")?.addEventListener("click",()=>deleteHistoryDay(date));
  byHistoryId("calendarBodyButton").addEventListener("click",()=>openBodyForm(date));
}
function periodStart(n){return shiftedDate(getTodayDate(),-(n-1));}
// All windows are inclusive calendar-day ranges, independent of the export scope.
const CHART_DAY=86400000;
const dayIndex=date=>Math.round(Date.parse(date)/CHART_DAY);
const indexDate=index=>new Date(index*CHART_DAY).toISOString().slice(0,10);
function chartBase(kind){
  const mode=kind==="diet"?dietDays:bodyDays,today=getTodayDate();
  let first;
  if(mode==="all"){
    if(kind==="diet")first=exportBounds().start;
    else first=[today,...bodyEntries.map(x=>x.date).filter(d=>isDateString(d)&&d<=today)].sort()[0];
  }else first=periodStart(mode);
  return {start:dayIndex(first),end:dayIndex(today)};
}
function clampChartWindow(base,first,last){
  const full=base.end-base.start+1,min=Math.min(7,full);
  const length=Math.max(min,Math.min(full,Math.round(last-first+1)));
  const start=Math.max(base.start,Math.min(base.end-length+1,Math.round(first)));
  return {start,end:start+length-1};
}
function chartWindow(kind){
  const base=chartBase(kind),picked=chartWindows[kind];
  return picked?clampChartWindow(base,picked.start,picked.end):base;
}
function windowDates(kind){
  const w=chartWindow(kind);
  return {start:indexDate(w.start),end:indexDate(w.end),days:w.end-w.start+1};
}
function setChartWindow(kind,first,last){
  const base=chartBase(kind),previous=chartWindow(kind),next=clampChartWindow(base,first,last);
  if(previous.start===next.start&&previous.end===next.end)return;
  chartWindows[kind]=next.start===base.start&&next.end===base.end?null:next;
  if(kind==="diet")renderTrends();else renderBody();
}
function zoomChart(kind,factor,anchor=1){
  const w=chartWindow(kind),length=w.end-w.start+1,base=chartBase(kind);
  const next=Math.max(Math.min(7,base.end-base.start+1),Math.min(base.end-base.start+1,Math.round(length*factor)));
  const first=Math.round(w.start+(length-next)*anchor);
  setChartWindow(kind,first,first+next-1);
}
function updateZoomUI(kind){
  const w=chartWindow(kind),base=chartBase(kind),n=w.end-w.start+1,full=base.end-base.start+1;
  byHistoryId(kind+"VisibleRange").textContent=indexDate(w.start)+" — "+indexDate(w.end);
  const toolbar=byHistoryId(kind+"Zoom");
  toolbar.querySelector("[data-zoom=in]").disabled=n<=Math.min(7,full);
  toolbar.querySelector("[data-zoom=out]").disabled=n>=full;
  toolbar.querySelector("[data-zoom=reset]").disabled=n>=full;
  const pan=byHistoryId(kind+"Pan");pan.max=String(full-n);pan.value=String(w.start-base.start);
  pan.disabled=n>=full;pan.classList.toggle("hidden",n>=full);
}
function initChartZoom(kind){
  const toolbar=byHistoryId(kind+"Zoom"),pan=byHistoryId(kind+"Pan"),chart=byHistoryId(kind+"Chart");
  toolbar.querySelectorAll("[data-zoom]").forEach(button=>button.addEventListener("click",()=>{
    if(button.dataset.zoom==="in")zoomChart(kind,0.55);
    else if(button.dataset.zoom==="out")zoomChart(kind,1.8);
    else {const base=chartBase(kind);setChartWindow(kind,base.start,base.end);}
  }));
  pan.addEventListener("input",()=>{const base=chartBase(kind),w=chartWindow(kind),first=base.start+Number(pan.value);setChartWindow(kind,first,first+w.end-w.start);});
  const pressed=new Map();let gesture=null;
  const plotWidth=()=>Math.max(1,chart.getBoundingClientRect().width*286/340);
  const fraction=x=>Math.max(0,Math.min(1,((x-chart.getBoundingClientRect().left)/Math.max(1,chart.getBoundingClientRect().width)*340-44)/286));
  const center=points=>points.reduce((n,p)=>n+p.x,0)/points.length;
  function begin(){
    if(!pressed.size){gesture=null;return;}
    const pts=[...pressed.values()],w=chartWindow(kind);
    gesture={start:w.start,length:w.end-w.start+1,x:center(pts),distance:pts.length===2?Math.max(1,Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)):null,width:plotWidth()};
  }
  chart.addEventListener("pointerdown",e=>{
    if(!e.target.closest("svg")||(e.pointerType==="mouse"&&e.button!==0)||pressed.size>=2)return;
    pressed.set(e.pointerId,{x:e.clientX,y:e.clientY});
    chart.setPointerCapture(e.pointerId);begin();
  });
  chart.addEventListener("pointermove",e=>{
    if(!pressed.has(e.pointerId)||!gesture)return;
    pressed.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const pts=[...pressed.values()],x=center(pts),base=chartBase(kind);
    if(pts.length===2&&gesture.distance){
      const distance=Math.max(1,Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)),full=base.end-base.start+1;
      const n=Math.max(Math.min(7,full),Math.min(full,Math.round(gesture.length*gesture.distance/distance)));
      const start=gesture.start+gesture.length*fraction(gesture.x)-n*fraction(x);
      setChartWindow(kind,start,start+n-1);
    }else if(pts.length===1){
      const shift=Math.round((gesture.x-x)*gesture.length/gesture.width);
      setChartWindow(kind,gesture.start+shift,gesture.start+shift+gesture.length-1);
    }
  });
  const end=e=>{if(pressed.delete(e.pointerId))begin();};
  chart.addEventListener("pointerup",end);chart.addEventListener("pointercancel",end);chart.addEventListener("lostpointercapture",end);
  chart.addEventListener("wheel",e=>{
    if(!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();zoomChart(kind,e.deltaY<0?0.8:1.25,fraction(e.clientX));
  },{passive:false});
}
function bodyRange(start,end){return bodyEntries.filter(m=>m.date>=start&&m.date<=end).sort((a,b)=>a.date.localeCompare(b.date));}
function dietRange(start,end){
  const group={};
  meals.filter(m=>m.date>=start&&m.date<=end).forEach(m=>(group[m.date]??=[]).push(m));
  return Object.keys(group).sort().map(date=>{
    const entries=group[date],totals=getNutritionTotals(entries),priced=entries.filter(e=>Number.isFinite(e.price)&&e.price>0);
    return {date,...totals,price:priced.length?priced.reduce((s,e)=>s+e.price,0):null};
  });
}
function activateButtons(container,attr,value){
  byHistoryId(container).querySelectorAll("button").forEach(btn=>{
    const active=String(btn.dataset[attr])===String(value);btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));
  });
}
function lineChart(rows,key,start,end,unit,goal=null){
  const points=rows.filter(m=>Number.isFinite(m[key])).map(m=>({date:m.date,v:m[key]}));
  if(!points.length)return '<div class="chart-empty">此期間尚無數據</div>';
  const width=340,height=160,left=44,right=10,top=14,bottom=30,plotW=width-left-right,plotH=height-top-bottom;
  const values=points.map(p=>p.v);if(Number.isFinite(goal))values.push(goal);
  const min=Math.min(...values),max=Math.max(...values),pad=Math.max((max-min)*0.14,(Math.abs(max)||1)*0.025,0.1);
  const lo=Math.max(0,min-pad),hi=max+pad;
  const startTime=dateValue(start).getTime(),endTime=dateValue(end).getTime(),span=Math.max(86400000,endTime-startTime);
  const x=date=>left+Math.max(0,Math.min(1,(dateValue(date).getTime()-startTime)/span))*plotW;
  const y=v=>top+(hi-v)/(hi-lo)*plotH;
  const tickFormat=v=>hFormat(v,unit==="kcal"||unit==="元"?0:1);
  let svg='<svg class="trend-svg" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="趨勢圖，'+points.length+' 個已記錄數值"><g>';
  [0,0.5,1].forEach(t=>{let v=lo+(hi-lo)*t,yy=y(v);svg+='<line x1="'+left+'" x2="'+(width-right)+'" y1="'+yy+'" y2="'+yy+'" class="chart-gridline"/><text x="'+(left-7)+'" y="'+(yy+4)+'" text-anchor="end" class="chart-tick">'+tickFormat(v)+'</text>';});
  if(Number.isFinite(goal))svg+='<line class="chart-goal" x1="'+left+'" x2="'+(width-right)+'" y1="'+y(goal)+'" y2="'+y(goal)+'"/>';
  const path=points.map((p,i)=>(i?"L":"M")+x(p.date).toFixed(2)+" "+y(p.v).toFixed(2)).join(" ");
  svg+='<path d="'+path+'" class="chart-line" fill="none"/>';
  points.forEach(p=>{svg+='<circle cx="'+x(p.date)+'" cy="'+y(p.v)+'" r="'+(points.length>20?2.2:3.2)+'" class="chart-dot"><title>'+p.date+'：'+hFormat(p.v)+' '+unit+'</title></circle>';});
  const ticks=[...new Set([start,shiftedDate(start,Math.floor((dayIndex(end)-dayIndex(start))/2)),end])];
  const years=start.slice(0,4)!==end.slice(0,4);
  ticks.forEach((date,i)=>{const label=years?date.slice(2).replaceAll("-","/"):shortDate(date);svg+='<text x="'+x(date)+'" y="'+(height-9)+'" text-anchor="'+(i===0?'start':i===ticks.length-1?'end':'middle')+'" class="chart-tick">'+label+'</text>';});
  svg+='</g></svg>';
  return '<div class="chart-unit">'+unit+(Number.isFinite(goal)?' · 虛線為目前 Goal '+hFormat(goal):'')+'</div>'+svg+'<div class="chart-caption">'+points.length+' 筆數據 · 未記錄的日期不視為 0</div>';
}
function calculateDietSummary(rows,key){
  const valid=rows.filter(r=>Number.isFinite(r[key]));
  return valid.length?valid.reduce((sum,r)=>sum+r[key],0)/valid.length:null;
}
function formatChange(key,value){
  const field=bodyField(key);
  return (value>0?"+":"")+hFormat(value,1)+(key==="body_fat"?" 個百分點":" "+field[3]);
}
function bodyChange(rows,key){
  const valid=rows.filter(r=>Number.isFinite(r[key]));
  return valid.length>1?{delta:valid.at(-1)[key]-valid[0][key],first:valid[0].date,last:valid.at(-1).date}:null;
}
function renderTrends(){
  activateButtons("dietPeriods","days",dietDays);
  const view=windowDates("diet");updateZoomUI("diet");
  const rows=dietRange(view.start,view.end),totalSpend=rows.filter(r=>Number.isFinite(r.price)).reduce((sum,r)=>sum+r.price,0),pricedDays=rows.filter(r=>Number.isFinite(r.price)).length;
  byHistoryId("dietOverview").innerHTML='<div class="period-overview"><div><small>有飲食紀錄</small><strong>'+rows.length+'<span> / '+view.days+' 日</span></strong></div><div><small>平均每日熱量</small><strong>'+hFormat(calculateDietSummary(rows,"calories"),0)+'<span> kcal</span></strong></div><div><small>已記錄花費</small><strong>'+(pricedDays?'NT$ '+hFormat(totalSpend,0):'—')+'</strong></div></div>';
  const key=byHistoryId("dietMetric").value,info=DIET_FIELDS[key];
  byHistoryId("dietChart").innerHTML=lineChart(rows,key,view.start,view.end,info.unit,key!=="price"?Number(goals[key]):null);
  byHistoryId("goalComparison").innerHTML=Object.keys(DIET_FIELDS).filter(k=>k!=="price").map(k=>{
    const field=DIET_FIELDS[k],avg=calculateDietSummary(rows,k),target=Number(goals[k]),ratio=avg!==null&&target>0?avg/target:null;
    return '<div class="goal-compare-row"><div class="goal-compare-heading"><span>'+field.label+'</span><strong>'+hFormat(avg,k==="calories"?0:1)+' / '+hFormat(target)+' '+field.unit+'</strong></div><div class="goal-compare-track"><span style="width:'+Math.min(100,Math.max(0,(ratio??0)*100))+'%"></span></div></div>';
  }).join("");
  renderTrainingTrends(view.days,view.start,view.end);
  const latest=goalHistory.at(-1);
  byHistoryId("goalHistoryNote").textContent="只統計有登錄的日期；未記錄不代表沒吃。平均值僅與目前 Goal 比較。"+(latest?"目前 Goal 自 "+latest.effective_date+" 起記錄；匯出含已知的歷史目標。":"");
  const bRows=bodyRange(view.start,view.end);
  byHistoryId("goalBodyChanges").innerHTML='<div class="body-change-grid">'+["weight","skeletal_muscle","body_fat"].map(k=>{
    const field=bodyField(k),change=bodyChange(bRows,k);
    return '<div><small>'+field[2]+'</small><strong>'+(change?formatChange(k,change.delta):'—')+'</strong></div>';
  }).join("")+'</div><p class="history-note no-margin">'+(bRows.length>=2?'比較此期間首末量測（'+shortDate(bRows[0].date)+'–'+shortDate(bRows.at(-1).date)+'）。':'需要兩次以上的測量才能比較變化。')+'</p>';
}
function openBodyForm(date){
  if(date>getTodayDate())date=getTodayDate();
  showHistoryMode("body");
  const existing=bodyEntries.find(m=>m.date===date);
  bodyEditingDate=existing?date:null;
  byHistoryId("bodyDate").max=getTodayDate();
  byHistoryId("bodyDate").value=date;
  for(const [key,id] of BODY_FIELDS)byHistoryId(id).value=existing?.[key]??"";
  byHistoryId("bodyFormTitle").textContent=existing?"編輯測量":"新增測量";
  byHistoryId("bodyFeedback").textContent="";
  byHistoryId("bodyPasteFallback").classList.add("hidden");
  byHistoryId("bodyJson").value="";
  byHistoryId("bodyForm").classList.remove("hidden");
  byHistoryId("bodyForm").scrollIntoView({block:"nearest",behavior:"smooth"});
}
function closeBodyForm(){
  byHistoryId("bodyForm").classList.add("hidden");bodyEditingDate=null;
}
async function pasteBodyMeasurement(){
  let input="";
  try{input=await navigator.clipboard?.readText()??"";}catch{}
  if(input.trim()&&importBodyMeasurement(input))return;
  byHistoryId("bodyPasteFallback").classList.remove("hidden");
  byHistoryId("bodyJson").value=input;
  byHistoryId("bodyJson").focus();
}
function importBodyMeasurement(input){
  try{
    const record=normalizeBodyImport(input,byHistoryId("bodyDate").value||getTodayDate());
    byHistoryId("bodyDate").value=record.date;
    for(const [key,id] of BODY_FIELDS)byHistoryId(id).value=record[key]??"";
    byHistoryId("bodyFeedback").textContent="已帶入資料，確認後按儲存。";
    byHistoryId("bodyPasteFallback").classList.add("hidden");
    return true;
  }catch(e){byHistoryId("bodyPasteFallback").classList.remove("hidden");byHistoryId("bodyFeedback").textContent=e.message;return false;}
}
function saveBodyMeasurement(){
  const date=byHistoryId("bodyDate").value;
  const record={date};
  for(const [key,id] of BODY_FIELDS){
    const field=byHistoryId(id);
    if(!field.reportValidity())return;
    record[key]=field.value===""?null:field.valueAsNumber;
  }
  try{
    const normalized=normalizeBodyImport(JSON.stringify(record),getTodayDate());
    if(bodyEntries.some(m=>m.date===date&&m.date!==bodyEditingDate)&&!confirm("這天已有測量紀錄，要取代它嗎？"))return;
    bodyEntries=bodyEntries.filter(m=>m.date!==date&&m.date!==bodyEditingDate).concat(normalized);
    saveBodyEntries();
    closeBodyForm();renderHistoryWorkspace();
  }catch(e){byHistoryId("bodyFeedback").textContent=e.message;}
}
function removeBodyMeasurement(date){
  if(!confirm("刪除 "+date+" 的身體測量紀錄？"))return;
  bodyEntries=bodyEntries.filter(m=>m.date!==date);saveBodyEntries();renderHistoryWorkspace();
}
function renderBody(){
  activateButtons("bodyPeriods","days",bodyDays);
  activateButtons("bodyMetricButtons","metric",bodyMetric);
  const rows=bodyEntries.slice().sort((a,b)=>b.date.localeCompare(a.date));
  const latest=rows[0];
  byHistoryId("bodyLatest").innerHTML=latest?'<div class="body-latest-card"><div class="body-latest-date">最近測量 · '+escapeHTML(latest.date)+'</div><div class="body-latest-values">'+["weight","skeletal_muscle","body_fat"].map(key=>{
    const field=bodyField(key),v=latest[key];
    return '<div><small>'+field[2]+'</small><strong>'+hFormat(v)+'<span>'+(Number.isFinite(v)?' '+field[3]:'')+'</span></strong></div>';
  }).join("")+'</div></div>':'<div class="chart-empty">尚無測量紀錄</div>';
  const field=bodyField(bodyMetric),view=windowDates("body");updateZoomUI("body");
  byHistoryId("bodyChart").innerHTML=lineChart(bodyRange(view.start,view.end),bodyMetric,view.start,view.end,field[3]);
  byHistoryId("bodyHistory").innerHTML=rows.length?rows.map(row=>'<div class="body-record"><div><strong>'+escapeHTML(row.date)+'</strong><p>'+BODY_FIELDS.filter(([k])=>Number.isFinite(row[k])).map(([k,,label,u])=>label+' '+hFormat(row[k])+u).join(' · ')+'</p></div><div class="body-record-actions"><button type="button" data-body-edit="'+row.date+'">編輯</button><button type="button" data-body-delete="'+row.date+'">刪除</button></div></div>').join(""):'<p class="history-note">尚無紀錄</p>';
  byHistoryId("bodyHistory").querySelectorAll("[data-body-edit]").forEach(el=>el.addEventListener("click",()=>openBodyForm(el.dataset.bodyEdit)));
  byHistoryId("bodyHistory").querySelectorAll("[data-body-delete]").forEach(el=>el.addEventListener("click",()=>removeBodyMeasurement(el.dataset.bodyDelete)));
}
