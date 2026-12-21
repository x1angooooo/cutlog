const todayTab =
  document.getElementById("todayTab");

const cpTab = document.getElementById("cpTab");
const cpPage = document.getElementById("cpPage");
const priceInput = document.getElementById("priceInput");
const historyTab =
  document.getElementById("historyTab");

const todayPage =
  document.getElementById("todayPage");

const historyPage =
  document.getElementById("historyPage");

const historyList =
  document.getElementById("historyList");

const addButton =
  document.getElementById("addButton");

const logDate = document.getElementById("logDate");
let selectedDate = getTodayDate();
logDate.value = selectedDate;

function selectLogDate(date) {
  selectedDate = date || getTodayDate();
  logDate.value = selectedDate;
  renderMeals();
}

logDate.addEventListener("change", () => selectLogDate(logDate.value));

const closeButton =
  document.getElementById("closeButton");

const saveButton =
  document.getElementById("saveButton");

const addPanel =
  document.getElementById("addPanel");

const overlay =
  document.getElementById("overlay");

const mealList =
  document.getElementById("mealList");

const currentCalories =
  document.getElementById("currentCalories");

const proteinElement =
  document.getElementById("protein");

const carbsElement =
  document.getElementById("carbs");

const fatElement =
  document.getElementById("fat");

const fiberSummary = document.getElementById("fiberSummary");
const sugarSummary = document.getElementById("sugarSummary");

const FIBER_PER_1000_KCAL = 14;
const SUGAR_LIMIT = 25;
const SODIUM_LIMIT_MG = 2000;
const nutrientFormat = new Intl.NumberFormat("zh-TW", {
  maximumFractionDigits: 2
});

const calorieProgress =
  document.getElementById("calorieProgress");

const calorieGoalText =
  document.querySelector(
    ".calorie-number .goal"
  );

const foodName =
  document.getElementById("foodName");

const caloriesInput =
  document.getElementById("caloriesInput");

const proteinInput =
  document.getElementById("proteinInput");

const carbsInput =
  document.getElementById("carbsInput");

const fatInput =
  document.getElementById("fatInput");

const fiberInput = document.getElementById("fiberInput");
const sodiumInput = document.getElementById("sodiumInput");
const sugarInput = document.getElementById("sugarInput");

const rememberedFoodList =
  document.getElementById("rememberedFoodList");

const memoryModeTab =
  document.getElementById("memoryModeTab");

const manualModeTab =
  document.getElementById("manualModeTab");

const memoryMode =
  document.getElementById("memoryMode");

const manualMode = document.getElementById("manualMode");
const nutritionPasteFallback = document.getElementById("nutritionPasteFallback");
const nutritionJson = document.getElementById("nutritionJson");
const importFeedback = document.getElementById("importFeedback");
const importButton = document.getElementById("importButton");

const addModes = [
  [memoryModeTab, memoryMode],
  [manualModeTab, manualMode]
];

const foodPanelTitle = document.getElementById("foodPanelTitle");
const addModeTabs = document.getElementById("addModeTabs");

let editingMealId = null;

const nutrientFields = [
  ["calories", caloriesInput, "熱量"],
  ["protein", proteinInput, "蛋白質"],
  ["carbs", carbsInput, "碳水"],
  ["fat", fatInput, "脂肪"],
  ["fiber", fiberInput, "膳食纖維"],
  ["sugar", sugarInput, "糖"],
  ["sodium_mg", sodiumInput, "鈉"]
];


// =============================
// 讀取資料
// =============================

let meals =
  JSON.parse(
    localStorage.getItem("meals")
  ) || [];

let foods =
  JSON.parse(
    localStorage.getItem("foods")
  ) || [];

let goals =
  JSON.parse(
    localStorage.getItem("goals")
  ) || {
    calories: 2000,
    protein: 140,
    carbs: 200,
    fat: 60
  };


// =============================
// 建立每日目標 UI
// 不需要修改 index.html
// =============================

function createGoalUI() {

  const calorieCard =
    document.querySelector(
      ".calorie-card"
    );

  const editGoalButton =
    document.createElement(
      "button"
    );

  editGoalButton.id =
    "editGoalButton";

  editGoalButton.type =
    "button";

  editGoalButton.className =
    "edit-goal-button";

  editGoalButton.textContent =
    "編輯每日目標";

  calorieCard.appendChild(
    editGoalButton
  );


  const goalPanel =
    document.createElement(
      "section"
    );

  goalPanel.id =
    "goalPanel";

  goalPanel.className =
    "goal-panel";

  goalPanel.innerHTML = `
    <div class="panel-handle"></div>

    <div class="panel-header">

      <h2>
        每日目標
      </h2>

      <button
        id="closeGoalButton"
        class="close-button"
        type="button"
      >
        ✕
      </button>

    </div>


    <div class="form-group">

      <label for="goalCaloriesInput">
        熱量
      </label>

      <div class="input-unit">

        <input
          id="goalCaloriesInput"
          type="number"
          inputmode="decimal"
        >

        <span>
          kcal
        </span>

      </div>

    </div>


    <div class="form-group">

      <label for="goalProteinInput">
        蛋白質
      </label>

      <div class="input-unit">

        <input
          id="goalProteinInput"
          type="number"
          inputmode="decimal"
        >

        <span>
          g
        </span>

      </div>

    </div>


    <div class="form-group">

      <label for="goalCarbsInput">
        碳水
      </label>

      <div class="input-unit">

        <input
          id="goalCarbsInput"
          type="number"
          inputmode="decimal"
        >

        <span>
          g
        </span>

      </div>

    </div>


    <div class="form-group">

      <label for="goalFatInput">
        脂肪
      </label>

      <div class="input-unit">

        <input
          id="goalFatInput"
          type="number"
          inputmode="decimal"
        >

        <span>
          g
        </span>

      </div>

    </div>


    <button
      id="saveGoalButton"
      class="save-button"
      type="button"
    >
      儲存目標
    </button>
  `;

  document.body.appendChild(
    goalPanel
  );


  // 直接由 JS 補上 CSS
  const style =
    document.createElement(
      "style"
    );

  style.textContent = `

    .edit-goal-button {
      margin-top: 16px;

      border: none;

      background: transparent;

      color: #34c759;

      font-weight: 600;

      padding: 0;

      cursor: pointer;
    }


    .goal-panel {
      position: fixed;

      left: 50%;
      bottom: 0;

      transform:
        translate(-50%, 105%);

      width: 100%;
      max-width: 500px;

      background: white;

      border-radius:
        24px 24px 0 0;

      padding:
        10px
        20px
        calc(
          20px +
          env(safe-area-inset-bottom)
        );

      transition:
        transform 0.3s ease;

      z-index: 40;

      max-height: 92vh;

      overflow-y: auto;
    }


    .goal-panel.active {
      transform:
        translate(-50%, 0);
    }


    @media (
      prefers-color-scheme: dark
    ) {

      .goal-panel {
        background: #2c2c2e;
      }

    }

  `;

  document.head.appendChild(
    style
  );
}


// 先建立 UI
createGoalUI();


// =============================
// 目標設定 DOM
// =============================

const editGoalButton =
  document.getElementById(
    "editGoalButton"
  );

const goalPanel =
  document.getElementById(
    "goalPanel"
  );

const closeGoalButton =
  document.getElementById(
    "closeGoalButton"
  );

const saveGoalButton =
  document.getElementById(
    "saveGoalButton"
  );

const goalCaloriesInput =
  document.getElementById(
    "goalCaloriesInput"
  );

const goalProteinInput =
  document.getElementById(
    "goalProteinInput"
  );

const goalCarbsInput =
  document.getElementById(
    "goalCarbsInput"
  );

const goalFatInput =
  document.getElementById(
    "goalFatInput"
  );


// =============================
// 共用工具
// =============================

function getTodayDate() {

  const now =
    new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() + 1
    ).padStart(
      2,
      "0"
    );

  const day =
    String(
      now.getDate()
    ).padStart(
      2,
      "0"
    );

  return `${year}-${month}-${day}`;
}


function createId() {

  if (
    window.crypto &&
    typeof crypto.randomUUID ===
      "function"
  ) {

    return crypto.randomUUID();

  }

  return (
    Date.now().toString(36) +
    Math.random()
      .toString(36)
      .slice(2)
  );
}


function getNumber(input) {

  const value =
    Number(
      input.value
    );

  if (
    Number.isNaN(value)
  ) {

    return 0;

  }

  return value;
}


function getNutritionTotals(entries) {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: null,
    sugar: null,
    sodium_mg: null
  };

  for (const entry of entries) {
    totals.calories += Number(entry.calories) || 0;
    totals.protein += Number(entry.protein) || 0;
    totals.carbs += Number(entry.carbs) || 0;
    totals.fat += Number(entry.fat) || 0;

    if (Number.isFinite(entry.fiber)) {
      totals.fiber = (totals.fiber ?? 0) + entry.fiber;
    }

    if (Number.isFinite(entry.sodium_mg)) {
      totals.sodium_mg = (totals.sodium_mg ?? 0) + entry.sodium_mg;
    }

    if (Number.isFinite(entry.sugar)) {
      totals.sugar = (totals.sugar ?? 0) + entry.sugar;
    }
  }

  return totals;
}


function formatNutrientDetails({ fiber, sugar, sodium_mg }) {
  if (fiber == null && sugar == null && sodium_mg == null) {
    return "";
  }

  const fiberText = fiber == null ? "—" : `${nutrientFormat.format(fiber)} g`;
  const sugarText = sugar == null ? "—" : `${nutrientFormat.format(sugar)} g`;
  const sodiumText = sodium_mg == null ? "" :
    ` · 鈉 ${nutrientFormat.format(sodium_mg)} mg`;
  return `膳食纖維 ${fiberText} · 糖 ${sugarText}${sodiumText}`;
}


function escapeHTML(value) {

  return String(value)
    .replaceAll(
      "&",
      "&amp;"
    )
    .replaceAll(
      "<",
      "&lt;"
    )
    .replaceAll(
      ">",
      "&gt;"
    )
    .replaceAll(
      '"',
      "&quot;"
    )
    .replaceAll(
      "'",
      "&#039;"
    );
}


// =============================
// 儲存資料
// =============================

function saveMeals() {

  localStorage.setItem(
    "meals",
    JSON.stringify(meals)
  );

}


function saveFoods() {

  localStorage.setItem(
    "foods",
    JSON.stringify(foods)
  );

}


function saveGoals() {

  localStorage.setItem(
    "goals",
    JSON.stringify(goals)
  );

}


// =============================
// 每日目標
// =============================

function openGoalPanel() {

  goalCaloriesInput.value =
    goals.calories;

  goalProteinInput.value =
    goals.protein;

  goalCarbsInput.value =
    goals.carbs;

  goalFatInput.value =
    goals.fat;


  goalPanel.classList.add(
    "active"
  );

  overlay.classList.add(
    "active"
  );

  document.body.classList.add(
    "panel-open"
  );

}


function closeGoalPanel() {

  goalPanel.classList.remove(
    "active"
  );

  overlay.classList.remove(
    "active"
  );

  document.body.classList.remove(
    "panel-open"
  );

}


function updateGoals() {

  const newCalories =
    getNumber(
      goalCaloriesInput
    );

  const newProtein =
    getNumber(
      goalProteinInput
    );

  const newCarbs =
    getNumber(
      goalCarbsInput
    );

  const newFat =
    getNumber(
      goalFatInput
    );


  if (
    newCalories <= 0
  ) {

    alert(
      "熱量目標要大於 0"
    );

    return;

  }


  goals = {

    calories:
      newCalories,

    protein:
      newProtein,

    carbs:
      newCarbs,

    fat:
      newFat

  };


  saveGoals();

  updateSummary();

  closeGoalPanel();

}


// =============================
// 今天的飲食
// =============================

function mealNutritionScore(meal) {
  const fields=["protein","carbs","fiber","fat","sugar","sodium_mg"];
  if(fields.some(k=>!Number.isFinite(meal[k])||meal[k]<0))return null;
  const cap=(v,t)=>Math.min(v/t,1);
  return Math.max(0,40*cap(meal.protein,30)+25*cap(meal.carbs,60)+15*cap(meal.fiber,8)+10*cap(meal.fat,15)-6*meal.sugar/10-4*meal.sodium_mg/700);
}
function mealCP(meal) {
  const s=mealNutritionScore(meal);
  return s===null||!Number.isFinite(meal.price)||meal.price<=0?null:s*100/meal.price;
}
function cpText(v){return v===null?"—":v.toFixed(1);}
function priceText(m){return Number.isFinite(m.price)&&m.price>0?"NT$ "+nutrientFormat.format(m.price):"未填價格";}
function updateCPForm(){
  const m={price:priceInput.value===""?null:priceInput.valueAsNumber};
  for(const [key,input] of nutrientFields)m[key]=input.value===""?null:input.valueAsNumber;
  document.getElementById("formCP").textContent=cpText(mealCP(m));
}
function updateDailySpend(list){
  const priced=list.filter(m=>Number.isFinite(m.price)&&m.price>0);
  const total=priced.reduce((sum,m)=>sum+m.price,0);
  document.getElementById("dailyPrice").textContent=priced.length?"花費 NT$ "+nutrientFormat.format(total):"花費 —";
}
function renderCPRank(){
  const rows=meals.filter(m=>mealCP(m)!==null).sort((a,b)=>mealCP(b)-mealCP(a));
  document.getElementById("cpRankList").innerHTML=rows.length?rows.map((m,i)=>`<div class="cp-rank-row"><span class="cp-rank-index">${i+1}</span><div class="cp-rank-name"><strong>${escapeHTML(m.name)}</strong><div class="meal-info">${priceText(m)} · ${escapeHTML(m.date.slice(5))} · P ${formatFoodValue(m.protein,1)} g</div></div><strong class="cp-rank-score">${cpText(mealCP(m))}</strong></div>`).join(""):'<div class="empty">尚無可計算 CP 值的餐點</div>';
}
function getSelectedMeals() {
  return meals.filter(meal => meal.date === selectedDate);
}


// =============================
// 新增食物：記憶 / 手動
// =============================

function showAddMode(activeTab) {
  for (const [tab, panel] of addModes) {
    const active = tab === activeTab;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-pressed", String(active));
    panel.classList.toggle("hidden", !active);
  }

  if (activeTab === memoryModeTab) {
    renderRememberedFoods();
  }
}


function setPasteFallback(visible) {
  nutritionPasteFallback.classList.toggle("hidden", !visible);
  importButton.setAttribute("aria-expanded", String(visible));
}


async function pasteNutrition() {
  if (!nutritionPasteFallback.classList.contains("hidden")) {
    importNutrition(nutritionJson.value);
    return;
  }

  let clipboardText = "";
  importButton.disabled = true;
  try {
    clipboardText = await navigator.clipboard?.readText() ?? "";
  } catch {
    // Some browsers restrict programmatic clipboard reads.
  } finally {
    importButton.disabled = false;
  }

  if (!addPanel.classList.contains("active") || manualMode.classList.contains("hidden")) {
    return;
  }

  if (clipboardText.trim() && importNutrition(clipboardText)) {
    return;
  }

  nutritionJson.value = clipboardText;
  setPasteFallback(true);
  nutritionJson.focus();
}


function importNutrition(input) {
  const source = input.trim();
  const fenced = source.match(/^```(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```$/i);
  let food;

  try {
    food = JSON.parse(fenced ? fenced[1] : source);
  } catch {
    importFeedback.textContent = "請貼上完整的 JSON 營養資料。";
    return false;
  }

  if (!food || typeof food !== "object" || Array.isArray(food) ||
      typeof food.name !== "string" || !food.name.trim()) {
    importFeedback.textContent = "請貼上一筆含食物名稱的營養資料。";
    return false;
  }

  if (food.sodium_mg === undefined) food.sodium_mg = food.sodium;

  for (const [key, , label] of nutrientFields) {
    const value = food[key];
    if (key === "sodium_mg" && value === undefined) continue;
    if (value !== null && (!Number.isFinite(value) || value < 0)) {
      importFeedback.textContent = `${label}欄位須為 0 以上的數字，未知時請填 null。`;
      return false;
    }
  }

  if(food.price!==undefined&&food.price!==null&&(!Number.isFinite(food.price)||food.price<=0)){
    importFeedback.textContent="價格須為正數，未知請填 null。";return false;
  }
  populateFoodForm(food);
  nutritionJson.value = "";
  importFeedback.textContent = "";
  setPasteFallback(false);
  importButton.focus();
  return true;
}


// =============================
// 新增食物面板
// =============================

function openPanel(meal = null) {

  clearForm();

  editingMealId = meal?.id ?? null;
  addModeTabs.classList.toggle("hidden", meal !== null);
  foodPanelTitle.textContent = meal ? "編輯食物" : "新增食物";
  saveButton.textContent = meal ? "儲存修改" : `加入 ${selectedDate.slice(5).replace("-", "/")}`;

  if (meal) {
    populateFoodForm(meal);
    showAddMode(manualModeTab);
  } else {
    showAddMode(memoryModeTab);
  }

  addPanel.classList.add(
    "active"
  );

  overlay.classList.add(
    "active"
  );

  document.body.classList.add(
    "panel-open"
  );

}


function closePanel() {

  editingMealId = null;

  addPanel.classList.remove(
    "active"
  );

  overlay.classList.remove(
    "active"
  );

  document.body.classList.remove(
    "panel-open"
  );

}


function closeAllPanels() {

  closePanel();
  goalPanel.classList.remove("active");

}


function clearForm() {
  populateFoodForm({});
  nutritionJson.value = "";
  importFeedback.textContent = "";
  setPasteFallback(false);
}


function populateFoodForm(food) {
  foodName.value = food.name?.trim() ?? "";

  for (const [key, input] of nutrientFields) {
    input.value = food[key] ?? "";
  }
  priceInput.value=food.price??"";
  updateCPForm();
}


function formatFoodValue(value, decimals) {
  return value == null ? "—" : Number(value).toFixed(decimals);
}


// =============================
// 食物記憶
// =============================

function rememberFood(meal) {

  const normalizedName =
    meal.name
      .trim()
      .toLowerCase();

  const existingFood =
    foods.find(
      food =>
        food.name
          .trim()
          .toLowerCase() ===
        normalizedName
    );


  if (existingFood) {

    existingFood.name =
      meal.name;

    for (const [key] of nutrientFields) {
      existingFood[key] = meal[key] ?? existingFood[key];
    }

    existingFood.lastUsed =
      Date.now();

  } else {

    foods.push({

      id:
        createId(),

      name:
        meal.name,

      calories:
        meal.calories,

      protein:
        meal.protein,

      carbs:
        meal.carbs,

      fat:
        meal.fat,

      fiber: meal.fiber,
      sugar: meal.sugar,
      sodium_mg: meal.sodium_mg,

      favorite:
        false,

      lastUsed:
        Date.now()

    });

  }


  saveFoods();

  renderRememberedFoods();

}


function getSortedFoods() {

  return [...foods]
    .sort(
      (a, b) => {

        const favoriteDifference =
          Number(
            Boolean(
              b.favorite
            )
          ) -
          Number(
            Boolean(
              a.favorite
            )
          );


        if (
          favoriteDifference !== 0
        ) {

          return favoriteDifference;

        }


        return (
          Number(
            b.lastUsed || 0
          ) -
          Number(
            a.lastUsed || 0
          )
        );

      }
    );

}


function renderRememberedFoods() {

  rememberedFoodList.innerHTML =
    "";

  const sortedFoods =
    getSortedFoods();


  if (
    sortedFoods.length === 0
  ) {

    rememberedFoodList.innerHTML = `
      <div class="no-remembered-foods">
        你輸入過的食物會出現在這裡
      </div>
    `;

    return;

  }


  sortedFoods.forEach(
    food => {

      const card =
        document.createElement(
          "button"
        );

      card.type =
        "button";

      card.className =
        "remembered-food-card";


      card.innerHTML = `
        <span class="remembered-food-name">

          ${escapeHTML(
            food.name
          )}

        </span>


        <span class="remembered-food-kcal">

          ${formatFoodValue(food.calories, 0)}
          kcal

        </span>


        <span class="remembered-food-macros">

          P ${formatFoodValue(food.protein, 1)}

          · C ${formatFoodValue(food.carbs, 1)}

          · F ${formatFoodValue(food.fat, 1)}

        </span>


        <span
          class="
            favorite-button
            ${
              food.favorite
                ? "is-favorite"
                : ""
            }
          "
        >

          ${
            food.favorite
              ? "★"
              : "☆"
          }

        </span>
      `;


      card.addEventListener(
        "click",
        function (event) {

          const favoriteButton =
            event.target.closest(
              ".favorite-button"
            );


          if (
            favoriteButton
          ) {

            event.stopPropagation();

            toggleFavorite(
              food.id
            );

            return;

          }


          fillFoodForm(
            food
          );

        }
      );


      rememberedFoodList.appendChild(
        card
      );

    }
  );

}


function fillFoodForm(food) {

  populateFoodForm(food);

  food.lastUsed =
    Date.now();

  saveFoods();

  renderRememberedFoods();

  showAddMode(manualModeTab);

}


function toggleFavorite(id) {

  const food =
    foods.find(
      food =>
        food.id === id
    );


  if (!food) {

    return;

  }


  food.favorite =
    !food.favorite;

  saveFoods();

  renderRememberedFoods();

}


// =============================
// 今天紀錄
// =============================

function renderMeals() {

  mealList.innerHTML =
    "";

  const selectedMeals =
    getSelectedMeals();


  if (
    selectedMeals.length === 0
  ) {

    mealList.innerHTML = `
      <div class="empty">

        這天還沒有紀錄

      </div>
    `;

  } else {

    selectedMeals.forEach(
      meal => {

        const card =
          document.createElement(
            "div"
          );

        card.className =
          "meal-card";

        const nutrientDetails = formatNutrientDetails(meal);


        card.innerHTML = `
          <div>

            <strong>

              ${escapeHTML(
                meal.name
              )}

            </strong>


            <div class="meal-info">

              P ${formatFoodValue(meal.protein, 1)} g

              · C ${formatFoodValue(meal.carbs, 1)} g

              · F ${formatFoodValue(meal.fat, 1)} g

            </div>

            ${nutrientDetails ? `<div class="meal-info">${nutrientDetails}</div>` : ""}
            <div class="meal-cp"><span>${priceText(meal)}</span><strong>CP ${cpText(mealCP(meal))}</strong></div>

          </div>


          <div class="meal-right">

            <span>

              ${formatFoodValue(meal.calories, 0)}
              kcal

            </span>


            <div class="meal-actions">
              <button class="edit-meal-button" type="button">編輯</button>
              <button class="delete-button" type="button">刪除</button>
            </div>

          </div>
        `;


        card.querySelector(".edit-meal-button").addEventListener("click", () => {
          openPanel(meal);
        });

        const deleteButton =
          card.querySelector(
            ".delete-button"
          );


        deleteButton.addEventListener(
          "click",
          function () {

            deleteMeal(
              meal.id
            );

          }
        );


        mealList.appendChild(
          card
        );

      }
    );

  }


  updateSummary();
  updateDailySpend(getSelectedMeals());
  renderCPRank();
}


// =============================
// 更新今日總計
// =============================

function updateSummary() {

  const { calories, protein, carbs, fat, fiber, sugar, sodium_mg } =
    getNutritionTotals(getSelectedMeals());

  const fiberGoal = Math.round(goals.calories * FIBER_PER_1000_KCAL / 1000);
  const sugarTotal = Number((sugar ?? 0).toFixed(2));
  const sugarOverLimit = sugarTotal > SUGAR_LIMIT;

  for (const [summary, key, amount, limit, caption] of [
    [fiberSummary, "fiber", fiber ?? 0, fiberGoal, "目標"],
    [sugarSummary, "sugar", sugarTotal, SUGAR_LIMIT, "上限"]
  ]) {
    summary.textContent = `${nutrientFormat.format(amount)} g`;
    document.getElementById(key + "Limit").textContent = `${caption} ${limit} g`;
  }
  if (sugarOverLimit) {
    document.getElementById("sugarLimit").textContent += " · 已超標";
  }
  sugarSummary.classList.toggle("over-limit", sugarOverLimit);

  const sodiumSummary = document.getElementById("sodiumSummary");
  const sodiumReached = sodium_mg !== null && sodium_mg >= SODIUM_LIMIT_MG;
  sodiumSummary.textContent = sodium_mg === null ? "—" : `${nutrientFormat.format(sodium_mg)} mg`;
  sodiumSummary.classList.toggle("over-limit", sodiumReached);
  document.getElementById("sodiumLimit").textContent =
    sodiumReached ? "上限 2,000 mg · 已達上限" : "上限 2,000 mg";

  currentCalories.textContent =
    calories.toFixed(0);


  calorieGoalText.textContent =
    `/ ${goals.calories} kcal`;
  
  const dailyFat = Number(fat.toFixed(2));
  fatElement.classList.toggle("over-limit", dailyFat > goals.fat);

  for (const [element, amount, goal] of [
    [proteinElement, protein, goals.protein],
    [carbsElement, carbs, goals.carbs],
    [fatElement, fat, goals.fat]
  ]) {
    const ratio = goal > 0 ? Math.min(100, Math.max(0, amount / goal * 100)) : 0;
    const displayAmount = element === fatElement && dailyFat !== Number(fat.toFixed(1))
      ? dailyFat.toFixed(2)
      : amount.toFixed(1);
    element.innerHTML = `
      <span class="macro-current">${displayAmount}<small> g</small></span>
      <span class="macro-goal">目標 ${Number(goal)} g</span>
      <span class="macro-track" aria-hidden="true"></span>`;
    element.style.setProperty("--filled", ratio + "%");
  }

  const percent = goals.calories > 0 ? Math.round(calories / goals.calories * 100) : 0;
  calorieProgress.style.setProperty("--filled", Math.max(0, Math.min(percent, 100)) + "%");
  document.getElementById("caloriePercent").textContent = percent + "%";
  calorieProgress.setAttribute("aria-label", `已攝取每日熱量目標的 ${percent}%`);
  const isToday = selectedDate === getTodayDate();
  document.getElementById("mealHeading").textContent = isToday ? "今天吃了什麼" : "這天吃了什麼";
  document.getElementById("calorieLabel").textContent = isToday ? "今日熱量" : "當日熱量";

}


// =============================
// 新增飲食
// =============================

function saveMeal() {

  const name =
    foodName.value.trim();


  if (!name) {

    alert(
      "先輸入食物名稱"
    );

    foodName.focus();

    return;

  }


  if (!fiberInput.reportValidity() || !sugarInput.reportValidity() || !sodiumInput.reportValidity()) {
    return;
  }

  if(!priceInput.reportValidity())return;
  const updatedFood = { name, price:priceInput.value===""?null:priceInput.valueAsNumber };

  for (const [key, input] of nutrientFields) {
    updatedFood[key] = input.value === "" ? null : input.valueAsNumber;
  }

  if (editingMealId === null) {
    const meal = { id: createId(), date: selectedDate, ...updatedFood };
    meals.push(meal);
    saveMeals();
    rememberFood(meal);
  } else {
    const index = meals.findIndex(meal => meal.id === editingMealId);
    if (index === -1) {
      alert("這筆紀錄已刪除。");
      closePanel();
      return;
    }

    meals[index] = { ...meals[index], ...updatedFood };
    saveMeals();
  }

  renderMeals();

  renderHistory();

  clearForm();

  closePanel();

}


// =============================
// 刪除單筆
// =============================

function deleteMeal(id) {

  meals =
    meals.filter(
      meal =>
        meal.id !== id
    );


  saveMeals();

  renderMeals();

  renderHistory();

}


// =============================
// 歷史紀錄
// =============================

function renderHistory() {

  historyList.innerHTML =
    "";


  if (
    meals.length === 0
  ) {

    historyList.innerHTML = `
      <div class="empty">

        還沒有歷史紀錄

      </div>
    `;

    return;

  }


  const grouped =
    {};


  meals.forEach(
    meal => {

      const date =
        String(
          meal.date
        );


      if (
        !grouped[date]
      ) {

        grouped[date] =
          [];

      }


      grouped[date].push(
        meal
      );

    }
  );


  const dates =
    Object.keys(
      grouped
    )
      .sort()
      .reverse();


  dates.forEach(
    date => {

      const dayMeals =
        grouped[date];

      const totals = getNutritionTotals(dayMeals);
      const { calories, protein, carbs, fat } = totals;
      const nutrientDetails = formatNutrientDetails(totals);


      const card =
        document.createElement(
          "div"
        );

      card.className =
        "history-day";


      const foodHTML =
        dayMeals
          .map(
            meal => `
              <div class="history-food">

                <span>

                  ${escapeHTML(
                    meal.name
                  )}

                </span>

                <span>

                  ${Number.isFinite(meal.price)&&meal.price>0?priceText(meal)+" · CP "+cpText(mealCP(meal))+" · ":""}
                  ${formatFoodValue(meal.calories, 0)}
                  kcal

                </span>

              </div>
            `
          )
          .join("");


      card.innerHTML = `
        <div class="history-date">

          <h3>
            ${escapeHTML(date)}
          </h3>


          <div class="history-actions">

            <span class="history-total">

              ${calories.toFixed(0)}
              kcal

            </span>


            <button
              class="history-delete-button"
              type="button"
            >

              刪除

            </button>

          </div>

        </div>


        <div class="history-macros">

          P ${protein.toFixed(1)} g

          · C ${carbs.toFixed(1)} g

          · F ${fat.toFixed(1)} g

        </div>


        ${nutrientDetails ? `<div class="meal-info">${nutrientDetails}</div>` : ""}

        <div class="history-foods">

          ${foodHTML}

        </div>
      `;


      const deleteButton =
        card.querySelector(
          ".history-delete-button"
        );


      deleteButton.addEventListener(
        "click",
        function () {

          deleteHistoryDay(
            date
          );

        }
      );


      historyList.appendChild(
        card
      );

    }
  );

}


// =============================
// 刪除整天
// =============================

function deleteHistoryDay(date) {

  const confirmed =
    confirm(
      `確定要刪除 ${date} 的全部紀錄嗎？`
    );


  if (
    !confirmed
  ) {

    return;

  }


  meals =
    meals.filter(
      meal =>
        String(
          meal.date
        ) !==
        String(
          date
        )
    );


  saveMeals();

  renderMeals();

  renderHistory();

}


// =============================
// 今天 / 歷史
// =============================

todayTab.addEventListener(
  "click",
  function () {

    todayPage.classList.remove(
      "hidden"
    );

    historyPage.classList.add(
      "hidden"
    );

    todayTab.classList.add(
      "active"
    );

    historyTab.classList.remove(
      "active"
    );

    cpPage.classList.add("hidden");
    cpTab.classList.remove("active");
    selectLogDate(getTodayDate());

  }
);


historyTab.addEventListener(
  "click",
  function () {

    todayPage.classList.add(
      "hidden"
    );

    historyPage.classList.remove(
      "hidden"
    );

    todayTab.classList.remove(
      "active"
    );

    historyTab.classList.add(
      "active"
    );

    cpPage.classList.add("hidden");
    cpTab.classList.remove("active");
    renderHistory();

  }
);


// =============================
// 記憶 / 手動
// =============================

cpTab.addEventListener("click",()=>{
  todayPage.classList.add("hidden");historyPage.classList.add("hidden");cpPage.classList.remove("hidden");
  todayTab.classList.remove("active");historyTab.classList.remove("active");cpTab.classList.add("active");
  renderCPRank();
});
for(const [,input] of nutrientFields)input.addEventListener("input",updateCPForm);
priceInput.addEventListener("input",updateCPForm);
for (const [tab] of addModes) {
  tab.addEventListener("click", () => showAddMode(tab));
}

importButton.addEventListener("click", pasteNutrition);
nutritionJson.addEventListener("paste", event => {
  const pastedText = event.clipboardData?.getData("text/plain");
  if (pastedText) {
    event.preventDefault();
    nutritionJson.value = pastedText;
    importNutrition(pastedText);
  }
});
nutritionJson.addEventListener("input", () => {
  importFeedback.textContent = "";
});


// =============================
// 新增食物
// =============================

addButton.addEventListener("click", () => openPanel());


closeButton.addEventListener(
  "click",
  closePanel
);


saveButton.addEventListener(
  "click",
  saveMeal
);


// =============================
// 目標設定
// =============================

editGoalButton.addEventListener(
  "click",
  openGoalPanel
);


closeGoalButton.addEventListener(
  "click",
  closeGoalPanel
);


saveGoalButton.addEventListener(
  "click",
  updateGoals
);


// =============================
// 點背景關閉目前面板
// =============================

overlay.addEventListener(
  "click",
  closeAllPanels
);


// =============================
// 初始化
// =============================

renderMeals();

renderHistory();

renderRememberedFoods();

// =============================
// PWA Service Worker
// =============================

if (
  "serviceWorker" in navigator
) {

  window.addEventListener(
    "load",
    function () {

      navigator
        .serviceWorker
        .register(
          "./service-worker.js"
        )
        .then(registration => {

          console.log(
            "Service Worker 已啟用",
            registration
          );

        })
        .catch(error => {

          console.error(
            "Service Worker 啟用失敗",
            error
          );

        });

    }
  );

}
