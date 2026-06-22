const cl = console.log;

const commentForm = document.getElementById("commentForm");
const title = document.getElementById("title");
const body = document.getElementById("body");
const userId = document.getElementById("userId");
// const body = document.getElementById("body");
const editBtn = document.getElementById("editBtn");

const updateBtn = document.getElementById("updateBtn");
const cardContainer = document.getElementById("cardContainer");

const spinner = document.getElementById("spinner");

let postArr = [];

let baseURl = "https://jsonplaceholder.typicode.com";

function snackbar(msg, icon) {
  swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

function makeApicall(method, url, body = null, successCb, errorCb) {
  let xhr = new XMLHttpRequest();

  spinner.classList.remove("d-none");

  xhr.open(method, url);
  xhr.send(body ? JSON.stringify(body) : null);
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status <= 299) {
      let res = JSON.parse(xhr.response);
      if (method === "GET" && Array.isArray(res)) {
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
        successCb(res.reverse());
      } else if (method === "POST") {
        successCb(body, res);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else if (method === "PUT") {
        successCb(body, res);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else if (method === "GET") {
        successCb(res);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else {
        successCb();
      }
    } else {
      snackbar("something wents wrong", "error");
    }
    spinner.classList.add("d-none");
  };
}

makeApicall("GET", `${baseURl}/posts`, null, creatPosts, snackbar);

function creatPosts(arr) {
  let result = "";
  arr.forEach((ele) => {
    result += `
    <div class="col-md-4 mt-3" id="${ele.id}">
            <div class="card shadow h-100 d-flex flex-column">
                <div class="card-header">
                <div data-toggle="tooltip" data-placement="top" title="${ele.title}"><strong>${ele.title}</strong></div>
                </div>
                <div class="card-body">
                  <div><strong>Email : ${ele.body}</strong></div>
                  

                  <div><strong>${ele.userId}</strong></div>
                </div>
                <div class="card-footer d-flex justify-content-between border-primary">
                  <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>

                  <button class="btn btn-light disableBtn  " onclick="onDelete(this)"><i class="fa-solid text-danger fa-2x fa-trash"></i></button>
                </div>
              </div>
            </div>
  `;
  });
  cardContainer.innerHTML = result;
}

function onsubmithandalar(ele) {
  ele.preventDefault();

  let newObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
  };

  let postUrl = `${baseURl}/posts`;
  snackbar(` New Post Add  Successfully`, "success");

  makeApicall("POST", postUrl, newObj, creatCard, snackbar);
}

function creatCard(body, res) {
  let div = document.createElement("div");
  div.className = "col-md-4 mt-3";

  div.id = res.id;

  div.innerHTML = `
  <div class="card shadow h-100 d-flex flex-column">
  <div class="card-header">
  <div  data-toggle="tooltip" data-placement="top" title="${body.title}><strong>${body.title}</strong></div>
  </div>
  <div class="card-body">
    <div><strong>Email : ${body.body}</strong></div>
    

    <div><strong>${body.userId}</strong></div>
  </div>
  <div class="card-footer d-flex justify-content-between border-primary">
    <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>

    <button class="btn btn-light disableBtn" onclick="onDelete(this)"><i class="fa-solid  fa-2x text-danger fa-trash"></i></button>
  </div>
</div>
  
  `;

  cardContainer.prepend(div);
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-4").id;
  localStorage.setItem("editId", editId);

  let editUrl = `${baseURl}/posts/${editId}`;

  makeApicall("GET", editUrl, null, patchData, snackbar);

  document.querySelectorAll(".disableBtn").forEach((btn) => {
    btn.disabled = true;
  });
}

function patchData(res) {
  let editObj = res;

  title.value = editObj.title;
  body.value = editObj.body;
  userId.value = editObj.userId;

  editBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  commentForm.classList.remove("d-none");

  commentForm.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function updatehandalar(ele) {
  let updateId = localStorage.getItem("editId");

  let updateObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
    id: updateId,
  };

  let updateUrl = `${baseURl}/posts/${updateId}`;

  makeApicall("PUT", updateUrl, updateObj, updateCard, snackbar);

  document.querySelectorAll(".disableBtn").forEach((btn) => {
    btn.disabled = false;
  });
}

function updateCard(body) {
  let updateId = localStorage.getItem("editId");
  let div = document.getElementById(updateId);

  div.innerHTML = `
  <div class="card shadow h-100 d-flex flex-column">
  <div class="card-header">
  <div  data-toggle="tooltip" data-placement="top" title="${body.title}><strong>${body.title}</strong></div>
  </div>
  <div class="card-body">
    <div><strong>Email : ${body.body}</strong></div>
    

    <div><strong>${body.userId}</strong></div>
  </div>
  <div class="card-footer d-flex justify-content-between border-primary">
    <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>

    <button class="btn btn-light disableBtn " onclick="onDelete(this)"><i class="fa-solid fa-2x text-danger fa-trash"></i></button>
  </div>
</div>
  `;

  editBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");

  div.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });

  snackbar("Post Update Successfully", "success");

  div.classList.add("highlight");

  setTimeout((highlight) => {
    div.classList.remove("highlight");
  }, 3000);

  commentForm.reset();
}

function onDelete(ele) {
  Swal.fire({
    title: "Are you sure?",
    text: "You wont to delete it",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    let deleteId = ele.closest(".col-md-4").id;
    if (result.isConfirmed) localStorage.setItem("deleteId", deleteId);

    let deleteUrl = `${baseURl}/posts/${deleteId}`;

    makeApicall("DELETE", deleteUrl, null, deleteCard, snackbar);
  });
}

function deleteCard() {
  let deleteId = localStorage.getItem("deleteId");
  document.getElementById(deleteId).remove();
  snackbar(`Post Delete with id ${deleteId}  Successfully", "success`);
  Swal.fire({
    title: "Deleted!",
    text: "Your post has been deleted.",
    icon: "success",
  });
}

function keyHandalar(eve) {
  cl(eve.key);
  if (eve.key === "Enter") {
    eve.preventDefault();
    updatehandalar();
  }
}

commentForm.addEventListener("submit", onsubmithandalar);
updateBtn.addEventListener("click", updatehandalar);

commentForm.addEventListener("keydown", keyHandalar);
