const API_KEY = "848cf4a6e0b44f60863a03ce45dcd2b0"; // your Spoonacular API key

// DOM Elements
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const resultsDiv = document.getElementById("results");
const favoritesDiv = document.getElementById("favorites");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const darkModeBtn = document.getElementById("darkModeBtn");
const spinner = document.getElementById("spinner");

// Modal Elements
const modal = document.getElementById("recipeModal");
const closeModal = document.getElementById("closeModal");
const modalTitle = document.getElementById("modalTitle");
const modalImage = document.getElementById("modalImage");
const modalIngredients = document.getElementById("modalIngredients");
const modalInstructions = document.getElementById("modalInstructions");
const recipeNotes = document.getElementById("recipeNotes");
const saveNotesBtn = document.getElementById("saveNotes");
const shareBtn = document.getElementById("shareRecipe");
const prevImgBtn = document.getElementById("prevImg");
const nextImgBtn = document.getElementById("nextImg");

let page = 1;
let allResults = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentRecipe = null;
let currentImageIndex = 0;
let imageList = [];

// Initialize
renderFavorites();

// Dark Mode Toggle
darkModeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// Search Button
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (!query) return alert("Please enter a recipe name!");
  searchRecipes(query);
});

// Load More Button
loadMoreBtn.addEventListener("click", () => {
  page++;
  renderResults(allResults);
});

// Close Modal
closeModal.addEventListener("click", () => hideModal());
window.onclick = e => { if (e.target === modal) hideModal(); };

// Hide Modal Function
function hideModal() {
  modal.style.display = "none";
}

// Fetch Recipes from API
async function searchRecipes(query) {
  spinner.style.display = "block";
  try {
    const url = `https://api.spoonacular.com/recipes/complexSearch?query=${query}&number=50&addRecipeInformation=true&apiKey=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    allResults = data.results || [];
    page = 1;
    renderResults(allResults);
  } catch (err) {
    alert("Error fetching recipes. Please try again later.");
  }
  spinner.style.display = "none";
}

// Render Search Results
function renderResults(results) {
  const perPage = 10;
  const start = (page - 1) * perPage;
  const end = page * perPage;
  const paginated = results.slice(start, end);

  if (page === 1) resultsDiv.innerHTML = "";
  paginated.forEach(recipe => {
    const card = document.createElement("div");
    card.className = "recipe-card";
    card.innerHTML = `
      <img src="${recipe.image}" alt="${recipe.title}" onclick="showDetails(${recipe.id})">
      <h3>${recipe.title}</h3>
      <button onclick="addFavorite(${recipe.id}, '${recipe.title}', '${recipe.image || ""}')">❤️ Favorite</button>
    `;
    resultsDiv.appendChild(card);
  });

  loadMoreBtn.style.display = end < results.length ? "block" : "none";
}

// Render Favorites
function renderFavorites() {
  favoritesDiv.innerHTML = "";
  favorites.forEach(fav => {
    const card = document.createElement("div");
    card.className = "recipe-card";
    card.innerHTML = `
      <img src="${fav.image}" alt="${fav.title}" onclick="showDetails(${fav.id})">
      <h3>${fav.title}</h3>
      <button onclick="removeFavorite(${fav.id})">❌ Remove</button>
    `;
    favoritesDiv.appendChild(card);
  });
}

// Add to Favorites
function addFavorite(id, title, image) {
  if (!favorites.some(f => f.id === id)) {
    favorites.push({ id, title, image, notes: "" });
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavorites();
  }
}

// Remove Favorite
function removeFavorite(id) {
  favorites = favorites.filter(f => f.id !== id);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  renderFavorites();
}

// Show Recipe Details
async function showDetails(id) {
  spinner.style.display = "block";
  const res = await fetch(`https://api.spoonacular.com/recipes/${id}/information?apiKey=${API_KEY}`);
  const recipe = await res.json();
  currentRecipe = recipe;

  modalTitle.innerText = recipe.title;
  modalImage.src = recipe.image || "";
  imageList = recipe.image ? [recipe.image] : [];
  currentImageIndex = 0;

  modalIngredients.innerHTML = "";
  recipe.extendedIngredients.forEach(ing => {
    const li = document.createElement("li");
    li.textContent = ing.original;
    modalIngredients.appendChild(li);
  });

  modalInstructions.innerText = recipe.instructions || "No instructions available.";

  const fav = favorites.find(f => f.id === id);
  recipeNotes.value = fav ? fav.notes : "";

  modal.style.display = "block";
  spinner.style.display = "none";
}

// Save Notes
saveNotesBtn.addEventListener("click", () => {
  if (!currentRecipe) return;
  const fav = favorites.find(f => f.id === currentRecipe.id);
  if (fav) {
    fav.notes = recipeNotes.value;
    localStorage.setItem("favorites", JSON.stringify(favorites));
    alert("Notes saved!");
  }
});

// Share Recipe
shareBtn.addEventListener("click", () => {
  if (!currentRecipe) return;
  navigator.clipboard.writeText(`https://spoonacular.com/recipes/${currentRecipe.id}`);
  alert("Recipe link copied!");
});

// Carousel Navigation
prevImgBtn.addEventListener("click", () => {
  if (imageList.length === 0) return;
  currentImageIndex = (currentImageIndex - 1 + imageList.length) % imageList.length;
  modalImage.src = imageList[currentImageIndex];
});

nextImgBtn.addEventListener("click", () => {
  if (imageList.length === 0) return;
  currentImageIndex = (currentImageIndex + 1) % imageList.length;
  modalImage.src = imageList[currentImageIndex];
});
