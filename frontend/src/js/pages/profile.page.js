import {
  initProfile,
  deleteAccount,
  updateAccount,
} from "../auth/auth_controllers.js";
import { fetchUserlist } from "../controllers/userlist_controller.js";

// Display the user profile
const displayProfileStats = async () => {
  const data = await initProfile();
  const profileDetails = document.querySelector(".profile__details");

  profileDetails.innerHTML = `
    <div class="profile__user">
        <div class="profile__avatar">
            <p>${data.username.slice(0, 1).toUpperCase()}</p>
        </div>
        <div class="profile__info">
            <h2>${data.username}</h2>
            <p>${data.email}</p>
        </div>
    </div>
    <div class="profile__cta">
        <button class="btn btn-delete">Delete Account</button>
        <button class="btn btn-secondary btn-update">Update Details</button>
    </div>
    `;
};

// Display the userlist stats
const displayUserlistStats = async () => {
  const userlist = await fetchUserlist();
  const profileStats = document.querySelector(".profile__stats");

  const total = userlist.length;
  const movies = userlist.filter((item) => item.media_type === "movie").length;
  const tvShows = userlist.filter((item) => item.media_type === "tv").length;
  const watched = userlist.filter((item) => item.watched).length;
  const liked = userlist.filter((item) => item.liked).length;

  profileStats.innerHTML = `
    <div class="profile__stat">
        <h3>${total}</h3>
        <p>Items Saved</p>
    </div>

    <div class="profile__stat">
        <h3>${movies}</h3>
        <p>Movies</p>
    </div>

    <div class="profile__stat">
        <h3>${tvShows}</h3>
        <p>TV Shows</p>
    </div>

    <div class="profile__stat">
        <h3>${watched}</h3>
        <p>Watched</p>
    </div>

    <div class="profile__stat">
        <h3>${liked}</h3>
        <p>Liked</p>
    </div>
  `;
};

const displayUserlist = async () => {
  const data = await fetchUserlist();
  // Check if the user is authenticated
  const token = localStorage.getItem("token");

  if (!data) return;

  const listCards = document.querySelector(".list__cards");
  const listItems = document.querySelector(".list-items");

  listCards.innerHTML = "";
  // Loop through the data and add each item to the list
  data.forEach((item) => {
    listCards.innerHTML += `<a href="singlemovie.html?id=${item.tmdb_id}&type=${item.media_type}" class="content-card" data-id="${item.id}">
          <img src="https://image.tmdb.org/t/p/w500/${item.poster_path}" alt="${item.title}" />
          <div class="content-card__info">
          <div class="content-card__text">
          <h3 class="content-card__title">${item.title}</h3>
          <div class="content-card__details">
            <p>${item.vote_average ? item.vote_average.toFixed(1) : ""}</p>
            <p>${item.release_date ? item.release_date.slice(0, 4) : ""}</p>
          </div></div>
            <button class="btn btn-secondary btn-remove">Remove From List</button>
          </div>
        </a>`;
  });
  // Check if the user is authenticated
  if (!token) {
    listItems.textContent = "Please Login To View Your Saved Items";
    return;
  }
  // Check if the data is empty
  listItems.textContent = data.length
    ? `${data.length} Items Saved`
    : "No items Saved";
};

const modal = document.getElementById("updateModal");

// Update and delete account
document.addEventListener("click", async (e) => {
  const button = e.target.closest(".btn-update, .btn-delete, .btn-close");
  if (!button) return;

  if (button.classList.contains("btn-delete")) {
    await deleteAccount();
  }

  if (button.classList.contains("btn-update")) {
    modal.classList.remove("hidden");
  }

  if (button.classList.contains("btn-close")) {
    modal.classList.add("hidden");
  }
});

// Submit form
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("updateForm");

  if (!form) return; // safety

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = {
      username: form.username.value,
      email: form.email.value,
      new_password: form.new_password.value,
      current_password: form.current_password.value,
    };

    Object.keys(formData).forEach((key) => {
      if (!formData[key]) delete formData[key];
    });

    const res = await updateAccount(formData);

    if (res) {
      modal.classList.add("hidden");
      displayProfileStats();
    }
  });
});

export const displayProfile = () => {
  displayProfileStats();
  displayUserlistStats();
  displayUserlist();
};
