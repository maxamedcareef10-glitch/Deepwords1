
import { supabase } from "../supabase.js";

// ======================================
// DEEPWORDS EXPLORE SYSTEM
// ======================================

const categoryList = document.getElementById("categoryList");
const exploreQuotes = document.getElementById("exploreQuotes");
const exploreSearch = document.getElementById("exploreSearch");
const exploreSearchBtn = document.getElementById("exploreSearchBtn");
const resultsTitle = document.getElementById("resultsTitle");
const quoteCount = document.getElementById("quoteCount");

let allQuotes = [];
let selectedCategory = "all";

const icons = {
    Love: "fa-heart",
    Life: "fa-earth-africa",
    Success: "fa-trophy",
    Wisdom: "fa-brain",
    Friendship: "fa-people-group",
    Motivation: "fa-fire",
    Family: "fa-house",
    Patience: "fa-leaf",
    Peace: "fa-dove",
    Knowledge: "fa-book"
};


// ======================================
// LOAD CATEGORIES
// ======================================

async function loadCategories() {

    const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .order("name");

    if (error) {

        console.error("Category Error:", error);

        categoryList.innerHTML = `
            <p>Unable to load categories.</p>
        `;

        return;
    }

    const allButton = document.createElement("button");

    allButton.className = "explore-category active";
    allButton.dataset.category = "all";

    allButton.innerHTML = `
        <i class="fa-solid fa-layer-group"></i>
        <span>All Quotes</span>
    `;

    categoryList.innerHTML = "";
    categoryList.appendChild(allButton);

    (data || []).forEach(category => {

        const button = document.createElement("button");

        button.className = "explore-category";
        button.dataset.category = category.name;

        const icon = document.createElement("i");

        icon.className =
            "fa-solid " +
            (icons[category.name] || "fa-book-open");

        const name = document.createElement("span");

        name.textContent = category.name;

        button.append(icon, name);

        categoryList.appendChild(button);

    });

    // Read category from URL

    const params = new URLSearchParams(window.location.search);

    const requestedCategory = params.get("category");

    if (requestedCategory) {

        const found = data.find(category =>
            category.name.toLowerCase() ===
            requestedCategory.toLowerCase()
        );

        if (found) {
            selectedCategory = found.name;
        }

    }

    updateActiveCategory();

}


// ======================================
// CATEGORY BUTTONS
// ======================================

categoryList.addEventListener("click", event => {

    const button = event.target.closest(".explore-category");

    if (!button) return;

    selectedCategory = button.dataset.category;

    updateActiveCategory();

    showQuotes();

});


function updateActiveCategory() {

    categoryList
        .querySelectorAll(".explore-category")
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.category === selectedCategory
            );

        });

}


// ======================================
// LOAD APPROVED QUOTES
// ======================================

async function loadQuotes() {

    exploreQuotes.innerHTML = "<p>Loading quotes...</p>";

    const { data, error } = await supabase
        .from("quotes")
        .select(`
            id,
            quote,
            author,
            category_id,
            created_at,
            categories (
                name
            )
        `)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {

        console.error("Quotes Error:", error);

        exploreQuotes.innerHTML = `
            <p>Unable to load quotes. Please try again.</p>
        `;

        quoteCount.textContent = "Loading failed";

        return;
    }

    allQuotes = data || [];

    showQuotes();

}


// ======================================
// DISPLAY QUOTES
// ======================================

function showQuotes() {

    const keyword = exploreSearch.value.trim().toLowerCase();

    let filteredQuotes = [...allQuotes];


    // CATEGORY FILTER

    if (selectedCategory !== "all") {

        filteredQuotes = filteredQuotes.filter(item =>

            item.categories?.name === selectedCategory

        );

    }


    // SEARCH FILTER

    if (keyword) {

        filteredQuotes = filteredQuotes.filter(item => {

            const quote = (item.quote || "").toLowerCase();

            const author = (item.author || "").toLowerCase();

            const category = (
                item.categories?.name || ""
            ).toLowerCase();

            return (
                quote.includes(keyword) ||
                author.includes(keyword) ||
                category.includes(keyword)
            );

        });

    }


    // RESULTS TITLE

    resultsTitle.textContent =
        selectedCategory === "all"
            ? "All Quotes"
            : selectedCategory + " Quotes";


    // QUOTE COUNT

    quoteCount.textContent =
        filteredQuotes.length + " Quotes Found";


    // CLEAR OLD RESULTS

    exploreQuotes.innerHTML = "";


    // NO RESULTS

    if (filteredQuotes.length === 0) {

        exploreQuotes.innerHTML = `
            <div class="no-quotes">

                <i class="fa-regular fa-face-frown"></i>

                <h3>No Quotes Found</h3>

                <p>
                    Try another category or search keyword.
                </p>

            </div>
        `;

        return;

    }


    // DISPLAY QUOTE CARDS

    filteredQuotes.forEach(item => {

        const card = document.createElement("article");

        card.className = "quote-item";


        const category = document.createElement("span");

        category.className = "category-label";

        category.textContent =
            item.categories?.name || "Wisdom";


        const heading = document.createElement("h3");

        heading.textContent = `"${item.quote}"`;


        const author = document.createElement("p");

        author.textContent =
            "— " + (item.author || "Unknown");


        const link = document.createElement("a");

        link.href =
            `quote.html?id=${encodeURIComponent(item.id)}`;

        link.className = "read-more";

        link.textContent = "Read Meaning →";


        card.append(category, heading, author, link);

        exploreQuotes.appendChild(card);

    });

}


// ======================================
// SEARCH
// ======================================

exploreSearchBtn.addEventListener("click", showQuotes);

exploreSearch.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        showQuotes();

    }

});


// ======================================
// START EXPLORE PAGE
// ======================================

async function initializeExplore() {

    await loadCategories();

    await loadQuotes();

}

initializeExplore();
