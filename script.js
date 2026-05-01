let currentPage = 1;
let pageSize = 15;
let totalPages = 1;

const API_URL = "http://localhost:8080/api/recipes";

// ---------------- INIT ----------------

document.addEventListener("DOMContentLoaded", () => {
  loadInitialData();
});

// ---------------- LOAD DATA ----------------

function loadInitialData() {

  fetch(`${API_URL}/cuisines`)
    .then(res => res.json())
    .then(data => {
      buildCuisineDropdown(data);
      applyFilters();
    })
    .catch(() => showApiError());
}

// ---------------- APPLY FILTERS ----------------

function applyFilters() {

  closeDrawer();

  const search = document.getElementById("search").value.trim();
  const cuisine = document.getElementById("cuisine").value;
  const sortValue = document.getElementById("sort").value;

  let url = `${API_URL}?page=${currentPage}&limit=${pageSize}`;

  if (search) url += `&search=${encodeURIComponent(search)}`;
  if (cuisine !== "all") url += `&cuisine=${encodeURIComponent(cuisine)}`;

  if (sortValue === "low") url += "&sortBy=rating&order=asc";
  if (sortValue === "high") url += "&sortBy=rating&order=desc";

  document.getElementById("loader").style.display = "block";

  fetch(url)
    .then(res => res.json())
    .then(data => {

      document.getElementById("loader").style.display = "none";

      if (!data.data || data.data.length === 0) {
        renderNoResults();
        return;
      }

      renderTable(data.data);

      totalPages = Math.ceil(data.total / pageSize);

      document.getElementById("pageInfo").innerText =
        `Page ${currentPage} / ${totalPages}`;

      document.getElementById("totalCount").innerText =
        "Total Recipes Found : " + data.total;

      document.querySelector(".paginationBox").style.display = "block";

    })
    .catch(() => showApiError());
}

// ---------------- TABLE ----------------

function renderTable(data) {

  const table = document.getElementById("table");

  table.innerHTML = `
    <tr>
      <th>S.No</th>
      <th>Title</th>
      <th>Cuisine</th>
      <th>Rating</th>
      <th>Total Time</th>
      <th>Serves</th>
    </tr>
  `;

  let startIndex = (currentPage - 1) * pageSize;

  data.forEach((r, index) => {

    const row = table.insertRow();
    row.onclick = () => openDrawer(r);

    row.innerHTML = `
      <td>${startIndex + index + 1}</td>
      <td class="title">${r.title || ""}</td>
      <td>${r.cuisine || ""}</td>
      <td>${renderStars(r.rating)} ${r.rating || ""}</td>
      <td>${r.totalTime || "-"}</td>
      <td>${r.serves || "-"}</td>
    `;
  });
}

// ---------------- NO DATA ----------------

function renderNoResults() {

  document.getElementById("table").innerHTML = `
    <tr>
      <td colspan="6" style="color:red;text-align:center">
        ❌ No Recipes Found
      </td>
    </tr>
  `;

  document.getElementById("pageInfo").innerText = "Page 0 / 0";
  document.getElementById("totalCount").innerText = "";

  document.querySelector(".paginationBox").style.display = "none";
}

// ---------------- API ERROR ----------------

function showApiError() {

  document.getElementById("loader").style.display = "none";

  document.getElementById("table").innerHTML = `
    <tr>
      <td colspan="6" style="color:red;text-align:center">
        ⚠ Unable to load recipes. Please try again later.
      </td>
    </tr>
  `;

  document.querySelector(".paginationBox").style.display = "none";
}

// ---------------- STARS ----------------

function renderStars(rating) {

  if (!rating) return "☆☆☆☆☆";

  let full = Math.floor(rating);
  let half = rating - full >= 0.5;

  let stars = "";

  for (let i = 1; i <= 5; i++) {

    if (i <= full) stars += "⭐";
    else if (i === full + 1 && half) stars += "🌓";
    else stars += "☆";
  }

  return stars;
}

// ---------------- DRAWER ----------------

function openDrawer(recipe) {

  document.getElementById("drawer").classList.add("open");

  document.getElementById("dTitle").innerText =
    recipe.title + " (" + recipe.cuisine + ")";

  document.getElementById("dDesc").innerText =
    recipe.description || "No description available";

  document.getElementById("dTotal").innerText =
    recipe.totalTime ? recipe.totalTime + " mins" : "-";

  document.getElementById("dPrep").innerText =
    recipe.prepTime ? recipe.prepTime + " mins" : "-";

  document.getElementById("dCook").innerText =
    recipe.cookTime ? recipe.cookTime + " mins" : "-";

  // Nutrition
  try {

    const nut = JSON.parse(recipe.nutrients || "{}");

    dCalories.innerText = nut.calories || "-";
    dCarbs.innerText = nut.carbohydrateContent || "-";
    dCholesterol.innerText = nut.cholesterolContent || "-";
    dFiber.innerText = nut.fiberContent || "-";
    dProtein.innerText = nut.proteinContent || "-";
    dSaturatedFat.innerText = nut.saturatedFatContent || "-";
    dSodium.innerText = nut.sodiumContent || "-";
    dSugar.innerText = nut.sugarContent || "-";
    dFat.innerText = nut.fatContent || "-";

  } catch {

    ["dCalories","dCarbs","dCholesterol","dFiber","dProtein",
     "dSaturatedFat","dSodium","dSugar","dFat"]
      .forEach(id => document.getElementById(id).innerText = "-");
  }
}

function closeDrawer() {

  document.getElementById("drawer").classList.remove("open");
  document.getElementById("timeBox").style.display = "none";
}

function toggleTime() {

  const box = document.getElementById("timeBox");
  box.style.display = box.style.display === "none" ? "block" : "none";
}

// ---------------- CONTROLS ----------------

function search() {
  currentPage = 1;
  applyFilters();
}

function changeLimit(val) {
  pageSize = parseInt(val);
  currentPage = 1;
  applyFilters();
}

function changeSort() {
  currentPage = 1;
  applyFilters();
}

function changeCuisine() {
  currentPage = 1;
  applyFilters();
}

// ---------------- PAGINATION ----------------

function nextPage() {
  if (currentPage < totalPages) {
    currentPage++;
    applyFilters();
  }
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    applyFilters();
  }
}

// ---------------- CUISINES ----------------

function buildCuisineDropdown(data) {

  const dropdown = document.getElementById("cuisine");

  dropdown.innerHTML = `<option value="all">All Cuisines</option>`;

  data.sort().forEach(c => {

    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;

    dropdown.appendChild(opt);
  });
}
