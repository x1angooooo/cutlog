// Daily training, self-reported movement, and complete analysis export.
const TRAINING_TYPES=["胸","背","矯正","腿","肩","手","有氧"];
const ACTIVITY_TYPES={low:"較少",normal:"一般",high:"較多"};
const ACTIVITY_KEY="cutlog-v1-activity";
const GOAL_HISTORY_KEY="cutlog-v1-goal-history";
let activityLog={started_at:null,days:{}},goalHistory=[];
function readLocalJSON(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function dateSpan(start,end){const out=[];for(let d=start;d<=end;d=shiftedDate(d,1))out.push(d);return out;}
function activityForDate(date){
  const item=activityLog.days[date];
  const tracked=date<=getTodayDate()&&(date>=activityLog.started_at||!!item);
  const training=item?.training??(tracked?[]:null);
  const movement=item?.activity??(tracked?"normal":null);
  return {training,training_source:item&&Array.isArray(item.training)?"selected":tracked?"default_none":"unknown",activity:movement,activity_source:item?.activity?"selected":tracked?"default":"unknown"};
}
function saveActivity(){localStorage.setItem(ACTIVITY_KEY,JSON.stringify(activityLog));}
function currentGoalSnapshot(){return {...goals,fiber_goal_g:Math.round(goals.calories*FIBER_PER_1000_KCAL/1000),sugar_limit_g:SUGAR_LIMIT,sodium_limit_mg:SODIUM_LIMIT_MG};}
function recordGoalSnapshot(){
  const goal=currentGoalSnapshot();
  if(JSON.stringify(goalHistory.at(-1)?.goal)===JSON.stringify(goal))return;
  goalHistory.push({effective_date:getTodayDate(),recorded_at:new Date().toISOString(),goal});
  localStorage.setItem(GOAL_HISTORY_KEY,JSON.stringify(goalHistory));
}
function goalAtDate(date){return goalHistory.filter(g=>g.effective_date<=date).at(-1)?.goal??null;}
function initActivityWorkspace(){
  const old=readLocalJSON(ACTIVITY_KEY,null);
  if(old&&isDateString(old.started_at)&&old.days&&typeof old.days==="object")activityLog=old;
  else{
    activityLog.started_at=getTodayDate();
    saveActivity();
  }
  const oldGoals=readLocalJSON(GOAL_HISTORY_KEY,[]);
  goalHistory=Array.isArray(oldGoals)?oldGoals:[];
  recordGoalSnapshot();
  document.querySelectorAll("[data-training]").forEach(btn=>btn.addEventListener("click",()=>{
    if(selectedDate>getTodayDate())return;
    const record=activityLog.days[selectedDate]??{};
    const selected=new Set(activityForDate(selectedDate).training??[]);
    if(selected.has(btn.dataset.training))selected.delete(btn.dataset.training);else selected.add(btn.dataset.training);
    activityLog.days[selectedDate]={...record,training:TRAINING_TYPES.filter(t=>selected.has(t))};
    saveActivity();renderDailyActivity(selectedDate);renderHistoryWorkspace();
  }));
  document.querySelectorAll("[data-movement]").forEach(btn=>btn.addEventListener("click",()=>{
    if(selectedDate>getTodayDate())return;
    const record=activityLog.days[selectedDate]??{};
    activityLog.days[selectedDate]={...record,activity:btn.dataset.movement};
    saveActivity();renderDailyActivity(selectedDate);renderHistoryWorkspace();
  }));
  byHistoryId("exportAll").addEventListener("click",downloadAnalysisExport);
}
function renderDailyActivity(date){
  const data=activityForDate(date),future=date>getTodayDate();
  document.querySelectorAll("[data-training]").forEach(btn=>{
    const active=data.training?.includes(btn.dataset.training)??false;
    btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));btn.disabled=future;
  });
  document.querySelectorAll("[data-movement]").forEach(btn=>{
    const active=(data.activity??(future?null:"normal"))===btn.dataset.movement;
    btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));btn.disabled=future;
  });
  byHistoryId("trainingStatus").textContent=future?"未來日期":data.training?.length?data.training.length+" 項":data.training===null?"尚未追蹤":"無健身";
  byHistoryId("movementStatus").textContent=future?"":data.activity_source==="selected"?"已記錄":data.activity_source==="unknown"?"尚未追蹤":"預設一般";
}
function renderHistoryActivity(date){
  const data=activityForDate(date);
  const tags=data.training?.length?data.training.map(t=>'<span class="training-tag">'+escapeHTML(t)+'</span>').join(""):'<span class="history-note no-margin">'+(data.training===null?"尚未追蹤":"無健身")+'</span>';
  const movement=data.activity===null?"尚未追蹤":ACTIVITY_TYPES[data.activity]+(data.activity_source==="default"?"（預設）":"");
  return '<section class="insight-card"><div class="analysis-tools within-card"><h3>訓練與活動</h3>'+(date<=getTodayDate()?'<button type="button" class="history-quiet" id="editHistoryActivity">編輯</button>':'')+'</div><div class="history-training-tags">'+tags+'</div><div class="history-activity-text">日常活動量 <strong>'+escapeHTML(movement)+'</strong></div></section>';
}
function renderTrainingTrends(n,start=periodStart(n),end=getTodayDate()){
  const days=dateSpan(start,end).map(activityForDate);
  const trained=days.filter(d=>d.training?.length).length,none=days.filter(d=>d.training?.length===0).length,unknown=n-trained-none;
  const defaults=days.filter(d=>d.activity_source==="default").length;
  const stats=TRAINING_TYPES.map(t=>[t,days.filter(d=>d.training?.includes(t)).length]);
  const activityCounts=Object.keys(ACTIVITY_TYPES).map(k=>[ACTIVITY_TYPES[k],days.filter(d=>d.activity===k).length]);
  const makeRow=([label,count],style)=>'<div class="frequency-row"><span>'+label+'</span><div class="frequency-track"><i class="'+style+'" style="width:'+count/n*100+'%"></i></div><b>'+count+' 日</b></div>';
  byHistoryId("trainingTrends").innerHTML='<div class="body-change-grid training-overview"><div><small>健身</small><strong>'+trained+' 日</strong></div><div><small>無健身</small><strong>'+none+' 日</strong></div><div><small>未追蹤</small><strong>'+unknown+' 日</strong></div></div><div class="frequency-grid">'+stats.map(x=>makeRow(x,"training-fill")).join("")+'</div><h4 class="movement-trend-title">日常活動量</h4><div class="frequency-grid">'+activityCounts.map(x=>makeRow(x,"movement-fill")).join("")+'</div><p class="history-note">「一般」含 '+defaults+' 日預設值；各訓練項目可複選，次數不能直接相加。</p>';
}
function exportBounds(){
  const today=getTodayDate();
  const dates=[today,activityLog.started_at,...meals.map(m=>m.date),...bodyEntries.map(m=>m.date),...Object.keys(activityLog.days),...goalHistory.map(g=>g.effective_date)].filter(isDateString).sort();
  return {start:dates[0],end:dates.at(-1)};
}
function buildAnalysisExport(){
  const {start,end}=exportBounds();
  const mealsByDate=new Map();
  for(const m of meals){if(!mealsByDate.has(m.date))mealsByDate.set(m.date,[]);mealsByDate.get(m.date).push(m);}
  const bodyByDate=new Map(bodyEntries.map(m=>[m.date,m]));
  const keys=["calories","protein","carbs","fat","fiber","sugar","sodium_mg","price"];
  const safeNum=v=>Number.isFinite(v)?v:null;
  const days=dateSpan(start,end).map(date=>{
    const entries=mealsByDate.get(date)??[];
    const activity=activityForDate(date);
    const coverage=Object.fromEntries(keys.map(k=>[k,entries.filter(m=>Number.isFinite(m[k])&&(k!=="price"||m[k]>0)).length]));
    const recordedTotals=Object.fromEntries(keys.map(k=>[k,coverage[k]?Math.round(entries.reduce((n,m)=>n+(Number.isFinite(m[k])&&(k!=="price"||m[k]>0)?m[k]:0),0)*1000)/1000:null]));
    return {date,meal_count:entries.length,recorded_totals:recordedTotals,meal_field_coverage:coverage,meals:entries.map(m=>({name:m.name,...Object.fromEntries(keys.map(k=>[k,safeNum(m[k])])),cp_per_ntd100:safeNum(mealCP(m))})),training:activity.training,training_source:activity.training_source,activity:activity.activity,activity_source:activity.activity_source,body_measurement:bodyByDate.get(date)??null,goal:goalAtDate(date)};
  });
  return {schema:"cutlog.analysis.v1",preview:false,range:{start,end,scope:"all_records"},exported_at:new Date().toISOString(),activity_tracking_started_at:activityLog.started_at,activity_labels:ACTIVITY_TYPES,training_types:TRAINING_TYPES,units:{calories:"kcal",protein:"g",carbs:"g",fat:"g",fiber:"g",sugar:"g",sodium_mg:"mg",price:"TWD",weight:"kg",skeletal_muscle:"kg",body_fat:"%",body_fat_mass:"kg",waist:"cm"},notes:["Recorded totals sum only known fields; missing meals do not imply zero intake.","Activity is self-reported daily movement separate from training; default normal is not confirmed.","Training default_none means no workouts selected, not verified inactivity.","Goals before tracking began are unknown; do not retroactively assume current goals."],coverage:{calendar_days:days.length,days_with_meals:days.filter(d=>d.meal_count>0).length,days_with_priced_meals:days.filter(d=>d.meal_field_coverage.price>0).length,days_with_body_measurement:days.filter(d=>d.body_measurement).length,days_with_selected_training:days.filter(d=>d.training?.length).length,days_with_explicit_activity:days.filter(d=>d.activity_source==="selected").length,days_with_default_activity:days.filter(d=>d.activity_source==="default").length,days_with_known_goal:days.filter(d=>d.goal).length},current_goal:currentGoalSnapshot(),goal_history:goalHistory.slice(),days};
}
function downloadAnalysisExport(){
  const status=byHistoryId("exportStatus");
  try{
    const data=buildAnalysisExport();
    const filename="cutlog-analysis-"+data.range.start+"_"+data.range.end+".json";
    const file=new Blob([JSON.stringify(data)],{type:"application/json"});
    const url=URL.createObjectURL(file);
    const a=document.createElement("a");
    a.href=url;a.download=filename;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    status.textContent="完整資料已產生，請將 JSON 檔案傳給 ChatGPT。";
  }catch(error){
    status.textContent="無法產生匯出檔案，請再試一次。";
    console.error("Analysis export failed",error);
  }
}
