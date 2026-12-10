
import { supabase } from "../supabase.js";

const loginLink = document.getElementById("loginLink");
const userArea = document.getElementById("userArea");
const adminArea = document.getElementById("adminArea");

const navbarUserName = document.getElementById("navbarUserName");

const userLogoutBtn = document.getElementById("userLogoutBtn");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");

async function updateNavbar() {

    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    // VISITOR
    if (error || !user) {

        loginLink.style.display = "inline-flex";
        userArea.style.display = "none";
        adminArea.style.display = "none";

        return;
    }

    loginLink.style.display = "none";

    // GET USER ROLE
    const { data: roleData, error: roleError } =
        await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle();

    if (roleError) {

        console.error("Role error:", roleError);

        userArea.style.display = "inline-flex";
        adminArea.style.display = "none";

        navbarUserName.textContent =
            user.user_metadata?.full_name ||
            user.email;

        return;
    }

    // ADMIN
    if (roleData?.role === "admin") {

        userArea.style.display = "none";
        adminArea.style.display = "inline-flex";

    }

    // NORMAL USER
    else {

        userArea.style.display = "inline-flex";
        adminArea.style.display = "none";

        navbarUserName.textContent =
            user.user_metadata?.full_name ||
            user.email;

    }

}


// LOGOUT
async function logout() {

    const { error } = await supabase.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    window.location.href = "index.html";

}

userLogoutBtn.addEventListener("click", logout);
adminLogoutBtn.addEventListener("click", logout);


// INITIAL CHECK
updateNavbar();


// UPDATE AFTER LOGIN OR LOGOUT
supabase.auth.onAuthStateChange(() => {

    setTimeout(() => {
        updateNavbar();
    }, 0);

});
