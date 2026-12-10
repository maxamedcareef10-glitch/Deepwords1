
import { supabase } from "../supabase.js";

// ==========================================
// DEEPWORDS ADMIN DASHBOARD
// ==========================================

const dashboardView = document.getElementById("dashboardView");
const quotesView = document.getElementById("quotesView");

const recentQuotes = document.getElementById("recentQuotes");
const quotesList = document.getElementById("quotesList");

const pageTitle = document.getElementById("pageTitle");
const listTitle = document.getElementById("listTitle");

const adminSearch = document.getElementById("adminSearch");
const pendingBadge = document.getElementById("pendingBadge");

const logoutBtn = document.getElementById("logoutBtn");

let currentStatus = "pending";
let allQuotes = [];
let isAdmin = false;

// ==========================================
// QUOTE DETAILS FIELDS
// ==========================================

const detailFields = [
    {
        section: "Quote Translations",
        fields: [
            ["translation_somali", "Somali Translation"],
            ["translation_arabic", "Arabic Translation"],
            ["translation_french", "French Translation"],
            ["translation_spanish", "Spanish Translation"]
        ]
    },
    {
        section: "English Meanings",
        fields: [
            ["normal_meaning", "English Normal Meaning"],
            ["deep_meaning", "English Deep Meaning"]
        ]
    },
    {
        section: "Somali Meanings",
        fields: [
            ["normal_meaning_so", "Somali Normal Meaning"],
            ["deep_meaning_so", "Somali Deep Meaning"]
        ]
    },
    {
        section: "Arabic Meanings",
        fields: [
            ["normal_meaning_ar", "Arabic Normal Meaning"],
            ["deep_meaning_ar", "Arabic Deep Meaning"]
        ]
    },
    {
        section: "French Meanings",
        fields: [
            ["normal_meaning_fr", "French Normal Meaning"],
            ["deep_meaning_fr", "French Deep Meaning"]
        ]
    },
    {
        section: "Spanish Meanings",
        fields: [
            ["normal_meaning_es", "Spanish Normal Meaning"],
            ["deep_meaning_es", "Spanish Deep Meaning"]
        ]
    }
];

// ==========================================
// EDIT FORM DESIGN
// ==========================================

function addEditFormStyles() {

    if (document.getElementById("quoteEditStyles")) return;

    const style = document.createElement("style");
    style.id = "quoteEditStyles";

    style.textContent = `
        #quoteEditModal {
            position: fixed;
            inset: 0;
            z-index: 9999;
            background: rgba(0,0,0,.82);
            display: none;
            justify-content: center;
            align-items: flex-start;
            padding: 25px 15px;
            overflow-y: auto;
        }

        #quoteEditModal.show {
            display: flex;
        }

        .quote-edit-box {
            width: 100%;
            max-width: 760px;
            background: #111c2e;
            color: #fff;
            padding: 25px;
            border-radius: 14px;
            border: 1px solid #35435b;
            margin: auto;
        }

        .quote-edit-box h2 {
            color: #d4ad68;
            margin-bottom: 8px;
        }

        .quote-edit-box .edit-description {
            color: #aab5c5;
            margin-bottom: 20px;
        }

        .edit-section-title {
            color: #d4ad68;
            margin: 25px 0 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid #35435b;
        }

        .edit-field {
            margin-bottom: 16px;
        }

        .edit-field label {
            display: block;
            margin-bottom: 7px;
            color: #e4e9f0;
            font-size: 14px;
        }

        .edit-field textarea {
            width: 100%;
            min-height: 85px;
            resize: vertical;
            padding: 12px;
            border-radius: 8px;
            border: 1px solid #35435b;
            background: #080e1a;
            color: white;
            font: inherit;
            box-sizing: border-box;
        }

        .edit-field textarea:focus {
            outline: none;
            border-color: #d4ad68;
        }

        .edit-buttons {
            display: flex;
            gap: 12px;
            margin-top: 25px;
            flex-wrap: wrap;
        }

        .edit-buttons button {
            padding: 12px 20px;
            border: none;
            border-radius: 7px;
            cursor: pointer;
            font-weight: bold;
        }

        .save-details-btn {
            background: #d4ad68;
            color: #080e1a;
        }

        .cancel-details-btn {
            background: #35435b;
            color: white;
        }

        .edit-details-btn {
            background: #d4ad68 !important;
            color: #080e1a !important;
        }

        @media(max-width: 600px) {
            .quote-edit-box {
                padding: 17px;
            }
        }
    `;

    document.head.appendChild(style);
}

// ==========================================
// CREATE EDIT MODAL
// ==========================================

function createEditModal() {

    if (document.getElementById("quoteEditModal")) return;

    addEditFormStyles();

    const modal = document.createElement("div");
    modal.id = "quoteEditModal";

    const box = document.createElement("div");
    box.className = "quote-edit-box";

    const heading = document.createElement("h2");
    heading.textContent = "Edit Quote Details";

    const description = document.createElement("p");
    description.className = "edit-description";
    description.textContent =
        "Add translations, normal meanings and deep meanings.";

    const quoteHeading = document.createElement("h3");
    quoteHeading.id = "editingQuoteText";
    quoteHeading.style.color = "#d4ad68";

    const form = document.createElement("form");
    form.id = "quoteDetailsForm";

    detailFields.forEach(section => {

        const sectionTitle = document.createElement("h3");
        sectionTitle.className = "edit-section-title";
        sectionTitle.textContent = section.section;

        form.appendChild(sectionTitle);

        section.fields.forEach(([name, labelText]) => {

            const wrapper = document.createElement("div");
            wrapper.className = "edit-field";

            const label = document.createElement("label");
            label.htmlFor = name;
            label.textContent = labelText;

            const textarea = document.createElement("textarea");
            textarea.id = name;
            textarea.name = name;
            textarea.placeholder = "Enter " + labelText + "...";

            wrapper.append(label, textarea);
            form.appendChild(wrapper);
        });
    });

    const buttons = document.createElement("div");
    buttons.className = "edit-buttons";

    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "save-details-btn";
    saveButton.textContent = "Save Changes";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "cancel-details-btn";
    cancelButton.textContent = "Cancel";

    cancelButton.addEventListener("click", closeEditModal);

    buttons.append(saveButton, cancelButton);
    form.appendChild(buttons);

    box.append(heading, description, quoteHeading, form);
    modal.appendChild(box);

    modal.addEventListener("click", event => {
        if (event.target === modal) closeEditModal();
    });

    form.addEventListener("submit", saveQuoteDetails);

    document.body.appendChild(modal);
}

let editingQuoteId = null;

// ==========================================
// OPEN EDIT FORM
// ==========================================

function openEditModal(item) {

    if (!isAdmin) return;

    createEditModal();

    editingQuoteId = item.id;

    document.getElementById("editingQuoteText").textContent =
        item.quote || "Untitled Quote";

    const form = document.getElementById("quoteDetailsForm");

    form.reset();

    detailFields.forEach(section => {

        section.fields.forEach(([name]) => {

            const field = form.elements.namedItem(name);

            if (field) {
                field.value = item[name] || "";
            }
        });
    });

    document.getElementById("quoteEditModal").classList.add("show");
}

// ==========================================
// CLOSE EDIT FORM
// ==========================================

function closeEditModal() {

    const modal = document.getElementById("quoteEditModal");

    if (modal) {
        modal.classList.remove("show");
    }

    editingQuoteId = null;
}

// ==========================================
// SAVE QUOTE DETAILS TO SUPABASE
// ==========================================

async function saveQuoteDetails(event) {

    event.preventDefault();

    if (!isAdmin || !editingQuoteId) return;

    const form = event.currentTarget;

    const saveButton = form.querySelector(".save-details-btn");

    const updateData = {};

    detailFields.forEach(section => {

        section.fields.forEach(([name]) => {

            updateData[name] =
                form.elements.namedItem(name).value.trim();
        });
    });

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    const { data, error } = await supabase
        .from("quotes")
        .update(updateData)
        .eq("id", editingQuoteId)
        .select("id");

    saveButton.disabled = false;
    saveButton.textContent = "Save Changes";

    if (error) {

        console.error("Saving quote details:", error);

        alert("Could not save details: " + error.message);

        return;
    }

    if (!data || data.length === 0) {

        alert("No quote was updated. Check your Supabase UPDATE policy.");

        return;
    }

    alert("Quote details saved successfully!");

    closeEditModal();

    await loadAllQuotes();
}

// ==========================================
// ADMIN SECURITY
// ==========================================

async function checkAdmin() {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        window.location.replace("./login.html");
        return false;
    }

    const user = data.user;

    const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

    if (roleError || !roleData) {

        console.error("Admin verification:", roleError);

        alert("Admin access denied.");

        await supabase.auth.signOut();

        window.location.replace("./login.html");

        return false;
    }

    const profileElement = document.querySelector(
        ".admin-profile strong"
    );

    if (profileElement) {

        profileElement.textContent =
            user.user_metadata?.full_name ||
            user.email ||
            "Administrator";
    }

    isAdmin = true;

    return true;
}

// ==========================================
// LOAD ALL QUOTES
// ==========================================

async function loadAllQuotes() {

    if (!isAdmin) return;

    recentQuotes.innerHTML = "<p>Loading submissions...</p>";
    quotesList.innerHTML = "<p>Loading quotes...</p>";

    const { data, error } = await supabase
        .from("quotes")
        .select(`
            id,
            quote,
            author,
            category_id,
            categories (
                name
            ),
            status,
            submitted_by,
            created_at,
            translation_somali,
            translation_arabic,
            translation_french,
            translation_spanish,
            normal_meaning,
            deep_meaning,
            normal_meaning_so,
            deep_meaning_so,
            normal_meaning_ar,
            deep_meaning_ar,
            normal_meaning_fr,
            deep_meaning_fr,
            normal_meaning_es,
            deep_meaning_es
        `)
        .order("created_at", { ascending: false });

    if (error) {

        console.error("Loading quotes error:", error);

        recentQuotes.textContent =
            "Unable to load quotes: " + error.message;

        quotesList.textContent =
            "Unable to load quotes: " + error.message;

        return;
    }

    allQuotes = data || [];

    updateStatistics();
    renderRecentQuotes();
    renderQuotesList();
}

// ==========================================
// STATISTICS
// ==========================================

function updateStatistics() {

    const pending = allQuotes.filter(
        q => q.status === "pending"
    ).length;

    const approved = allQuotes.filter(
        q => q.status === "approved"
    ).length;

    const rejected = allQuotes.filter(
        q => q.status === "rejected"
    ).length;

    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("approvedCount").textContent = approved;
    document.getElementById("rejectedCount").textContent = rejected;
    document.getElementById("totalCount").textContent = allQuotes.length;

    pendingBadge.textContent = pending;
}

// ==========================================
// CREATE QUOTE CARD
// ==========================================

function createQuoteCard(item) {

    const card = document.createElement("article");
    card.className = "admin-quote-card";

    const top = document.createElement("div");
    top.className = "admin-quote-top";

    const category = document.createElement("span");
    category.className = "admin-category";

    category.textContent =
        item.categories?.name || "Uncategorized";

    const status = document.createElement("span");
    status.className = "status-label status-" + item.status;
    status.textContent = item.status;

    top.append(category, status);

    const heading = document.createElement("h3");
    heading.textContent = `"${item.quote || ""}"`;

    const meta = document.createElement("p");
    meta.className = "admin-quote-meta";

    const date = item.created_at
        ? new Date(item.created_at).toLocaleString()
        : "Unknown date";

    meta.textContent =
        "Author: " + (item.author || "Unknown") +
        " | Submitted: " + date;

    const actions = document.createElement("div");
    actions.className = "admin-quote-actions";

    // EDIT DETAILS

    const editButton = document.createElement("button");

    editButton.className = "admin-action edit-details-btn";
    editButton.textContent = "Edit Details";

    editButton.addEventListener("click", () => {
        openEditModal(item);
    });

    actions.appendChild(editButton);

    // APPROVE

    if (item.status !== "approved") {

        const approve = document.createElement("button");

        approve.className = "admin-action approve-btn";
        approve.textContent = "Approve";

        approve.addEventListener("click", () => {
            updateQuoteStatus(item.id, "approved");
        });

        actions.appendChild(approve);
    }

    // REJECT

    if (item.status !== "rejected") {

        const reject = document.createElement("button");

        reject.className = "admin-action reject-btn";
        reject.textContent = "Reject";

        reject.addEventListener("click", () => {
            updateQuoteStatus(item.id, "rejected");
        });

        actions.appendChild(reject);
    }

    // DELETE

    const deleteButton = document.createElement("button");

    deleteButton.className = "admin-action delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
        deleteQuote(item.id);
    });

    actions.appendChild(deleteButton);

    card.append(top, heading, meta, actions);

    return card;
}

// ==========================================
// RECENT PENDING QUOTES
// ==========================================

function renderRecentQuotes() {

    recentQuotes.innerHTML = "";

    const pending = allQuotes
        .filter(q => q.status === "pending")
        .slice(0, 5);

    if (pending.length === 0) {

        recentQuotes.innerHTML = `
            <div class="admin-empty">
                <p>No pending submissions.</p>
            </div>
        `;

        return;
    }

    pending.forEach(item => {
        recentQuotes.appendChild(createQuoteCard(item));
    });
}

// ==========================================
// RENDER QUOTES LIST
// ==========================================

function renderQuotesList() {

    quotesList.innerHTML = "";

    const keyword = adminSearch.value.trim().toLowerCase();

    let filtered = allQuotes.filter(
        q => q.status === currentStatus
    );

    if (keyword) {

        filtered = filtered.filter(item => {

            const quote = (item.quote || "").toLowerCase();
            const author = (item.author || "").toLowerCase();

            const category =
                (item.categories?.name || "").toLowerCase();

            return (
                quote.includes(keyword) ||
                author.includes(keyword) ||
                category.includes(keyword)
            );
        });
    }

    if (filtered.length === 0) {

        quotesList.innerHTML = `
            <div class="admin-empty">
                <p>No ${currentStatus} quotes found.</p>
            </div>
        `;

        return;
    }

    filtered.forEach(item => {
        quotesList.appendChild(createQuoteCard(item));
    });
}

// ==========================================
// UPDATE STATUS
// ==========================================

async function updateQuoteStatus(id, newStatus) {

    if (!confirm("Are you sure you want to " + newStatus + " this quote?")) {
        return;
    }

    const { data, error } = await supabase
        .from("quotes")
        .update({ status: newStatus })
        .eq("id", id)
        .select("id");

    if (error) {

        console.error("Update error:", error);
        alert("Update failed: " + error.message);

        return;
    }

    if (!data || data.length === 0) {

        alert("No quote updated. Check UPDATE policy.");

        return;
    }

    alert("Quote " + newStatus + " successfully!");

    await loadAllQuotes();
}

// ==========================================
// DELETE QUOTE
// ==========================================

async function deleteQuote(id) {

    if (!confirm("Permanently delete this quote?")) {
        return;
    }

    const { data, error } = await supabase
        .from("quotes")
        .delete()
        .eq("id", id)
        .select("id");

    if (error) {

        console.error("Delete error:", error);
        alert("Delete failed: " + error.message);

        return;
    }

    if (!data || data.length === 0) {

        alert("No quote deleted. Check DELETE policy.");

        return;
    }

    alert("Quote deleted successfully!");

    await loadAllQuotes();
}

// ==========================================
// NAVIGATION
// ==========================================

function openView(view) {

    if (view === "dashboard") {

        dashboardView.hidden = false;
        quotesView.hidden = true;

        pageTitle.textContent = "Dashboard";

    } else if (
        ["pending", "approved", "rejected"].includes(view)
    ) {

        dashboardView.hidden = true;
        quotesView.hidden = false;

        currentStatus = view;

        const titles = {
            pending: "Pending Quotes",
            approved: "Approved Quotes",
            rejected: "Rejected Quotes"
        };

        pageTitle.textContent = titles[view];
        listTitle.textContent = titles[view];

        adminSearch.value = "";

        renderQuotesList();

    } else {
        return;
    }

    document.querySelectorAll(".nav-item").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.view === view
        );

    });
}

// ==========================================
// NAVIGATION EVENTS
// ==========================================

document.querySelectorAll("[data-view]").forEach(button => {

    button.addEventListener("click", () => {
        openView(button.dataset.view);
    });

});

// ==========================================
// SEARCH
// ==========================================

adminSearch.addEventListener("input", () => {
    renderQuotesList();
});

// ==========================================
// LOGOUT
// ==========================================

logoutBtn.addEventListener("click", async () => {

    if (!confirm("Are you sure you want to logout?")) {
        return;
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    window.location.replace("./login.html");
});

// ==========================================
// INITIALIZE
// ==========================================

async function initializeAdmin() {

    dashboardView.hidden = true;
    quotesView.hidden = true;

    const verified = await checkAdmin();

    if (!verified) return;

    dashboardView.hidden = false;

    await loadAllQuotes();

    console.log("DeepWords Admin Dashboard ready.");
}

initializeAdmin();
