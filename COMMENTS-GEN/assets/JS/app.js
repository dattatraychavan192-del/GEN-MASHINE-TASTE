const cl = console.log;

const commentForm = document.getElementById("commentForm");
const title = document.getElementById("title");
const body = document.getElementById("body");
const userId = document.getElementById("userId");
const editBtn = document.getElementById("editBtn");

const updateBtn = document.getElementById("updateBtn");
const cardContainer = document.getElementById("cardContainer");

const spinner = document.getElementById("spinner");

let postArr = [];

let baseUrl = "https://jsonplaceholder.typicode.com";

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
        successCb(res);
      } else if (method === "POST") {
        successCb(body, res);
      } else if (method === "PATCH") {
        successCb(body);
      } else if (method === "GET") {
        successCb(res);
      } else {
        successCb(body);
      }
    } else {
      snackbar("something wents wrong", "error");
    }
    spinner.classList.add("d-none");
  };
}

let posturl = `${baseUrl}/posts`;
makeApicall("GET", posturl, null, creatPosts, snackbar);

function creatPosts(arr) {
  let result = "";
  arr.forEach((ele) => {
    result += `
    <div class="col-md-4 mt-3" id="${ele.id}">
            <div class="card shadow h-100 d-flex flex-column">
                <div class="card-header">
                <div ><strong>${ele.title}</strong></div>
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

  let postUrl = `${baseUrl}/posts`;
  snackbar(` New Post Add  Successfully`, "success");

  makeApicall("POST", postUrl, newObj, creatCard, snackbar);
}

function creatCard(newObj) {
  let div = document.createElement("div");
  div.className = "col-md-4 mt-3";

  div.id = newObj.id;

  div.innerHTML = `
  <div class="card shadow h-100 d-flex flex-column">
  <div class="card-header">
  <div  ><strong>${newObj.title}</strong></div>
  </div>
  <div class="card-body">
    <div><strong>Email : ${newObj.body}</strong></div>
    

    <div><strong>${newObj.userId}</strong></div>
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

  let editUrl = `${baseUrl}/posts/${editId}`;

  makeApicall("GET", editUrl, null, patchData, snackbar);
}

function patchData(res) {
  let editObj = res;

  title.value = editObj.title;
  body.value = editObj.body;
  userId.value = editObj.userId;

  editBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  commentForm.classList.remove("d-none");
}

function updatehandalar(ele) {
  let updateId = localStorage.getItem("editId");

  let updateObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
    id: updateId,
  };

  let updateUrl = `${baseUrl}/posts/${updateId}`;

  makeApicall("PATCH", updateUrl, updateObj, updateCard, snackbar);
}

function updateCard(updateObj) {
  let updateId = localStorage.getItem("editId");
  let div = document.getElementById(updateId);

  div.innerHTML = `
  <div class="card shadow h-100 d-flex flex-column">
  <div class="card-header">
  <div  ><strong>${updateObj.title}</strong></div>
  </div>
  <div class="card-body">
    <div><strong>Email : ${updateObj.body}</strong></div>
    

    <div><strong>${updateObj.userId}</strong></div>
  </div>
  <div class="card-footer d-flex justify-content-between border-primary">
    <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>

    <button class="btn btn-light disableBtn " onclick="onDelete(this)"><i class="fa-solid fa-2x text-danger fa-trash"></i></button>
  </div>
</div>
  `;

  editBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");

  commentForm.reset();
  snackbar("Post Update Successfully", "success");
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
    if (result.isConfirmed) {
      localStorage.setItem("deleteId", deleteId);
      let deleteUrl = `${baseUrl}/posts/${deleteId}`;

      makeApicall("DELETE", deleteUrl, null, deleteCard, snackbar);
    }
  });
}

function deleteCard() {
  let deleteId = localStorage.getItem("deleteId");
  document.getElementById(deleteId).remove();
  snackbar("Post Delete with id Successfully", "success");
}

commentForm.addEventListener("submit", onsubmithandalar);
updateBtn.addEventListener("click", updatehandalar);
