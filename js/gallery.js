// ===== GALLERY =====
const gallery = document.querySelector(".gallery");
const galleryBg = document.getElementById("gallery-bg");
const galleryTitle = document.getElementById("galleryTitle");
const galleryDate = document.getElementById("galleryDate");
const galleryBtn = document.getElementById("galleryBtn");

const picture = [
  {
    img_path: "./assets/images/1.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/2.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/3.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/4.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/5.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/6.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/7.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/8.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/9.jpg",
    name: "two of us",
    date: "2006"
  },
  {
    img_path: "./assets/images/10.jpg",
    name: "two of us",
    date: "2006"
  },
];

let galleryIndex = 0;
let galleryTimer = 0;


function showGallery(index) {
  galleryIndex = (index + picture.length) % picture.length;
  const item = picture[galleryIndex];

  gallery.classList.add("is-changing");
  setTimeout(() => {
    galleryBg.style.backgroundImage = `url(${item.img_path})`;
    galleryTitle.textContent = item.name;
    galleryDate.textContent = item.date;
    gallery.classList.remove("is-changing");
  }, 400);
}

function loadgallery() {
  showGallery(0);
  clearInterval(galleryTimer);
  galleryTimer = setInterval(() => showGallery(galleryIndex + 1), 4000);
}
