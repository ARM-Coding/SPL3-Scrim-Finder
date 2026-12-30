export let userIsLoggedIn = false;
export let registeredUsername = "null";
export let registeredTeamName = "null";

const openLoginBtn = document.getElementById("open-login-btn");
const loginMenu = document.getElementById("login-menu");
const loginBtn = document.getElementById("login-btn");
const usernameDisplay = document.getElementById("username-display");

export function initLogin() {
    openLoginBtn.addEventListener('click', () => {
        loginMenu.showModal();
    });

    loginBtn.addEventListener('click', () => {
        userLoggingIn();
    });
}

export function userLoggingIn() {
    const username = document.getElementById("user-nickname").value;
    const teamName = document.getElementById("user-team-name").value;

    if (username.length !== 0 && teamName.length !== 0) {
        loginMenu.close();
        openLoginBtn.hidden = true;
        usernameDisplay.innerText = username;
        usernameDisplay.hidden = false;

        registeredUsername = username;
        registeredTeamName = teamName;
        userIsLoggedIn = true;
    }
}