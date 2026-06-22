const cl = console.log;

const commentForm = document.getElementById("commentForm");
const title = document.getElementById("title");
const body = document.getElementById("body");
const userId = document.getElementById("userId");
const editBtn = document.getElementById("editBtn");

const updateBtn = document.getElementById("updateBtn");
const cardContainer = document.getElementById("cardContainer");

let postArr = [];

let baseURl = "https://jsonplaceholder.typicode.com";

function snackbar(msg, icon) {
  swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

let spinner = document.getElementById("spinner");

function makeApicall(method, url, body = null, successCb, errorCb) {
  let xhr = new XMLHttpRequest();
  spinner.classList.remove("d-none");

  xhr.open(method, url);
  xhr.send(body ? JSON.stringify(body) : null);
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status <= 299) {
      let res = JSON.parse(xhr.response);
      if (method === "GET" && Array.isArray(res)) {
        successCb(res.reverse());
      } else if (method === "POST") {
        successCb(body, res);
      } else if (method === "PUT") {
        successCb(body, res);
      } else if (method === "GET") {
        successCb(res);
      } else {
        successCb();
      }
      spinner.classList.add("d-none");
    } else {
    }
  };
}

makeApicall("GET", `${baseURl}/posts`, null, creatPosts, snackbar);

function creatPosts(arr) {
  let result = "";
  arr.forEach((ele) => {
    result += `
    <div class="col-md-4 mt-3" id="${ele.id}">
            <div class="card shadow h-100 d-flex flex-column">
                <div class="card-header bg-primary">
                <div >${ele.title}</div>
                </div>
                <div class="card-body">
                  <div>Email : ${ele.body}</div>
                  

                  <div><strong>${ele.userId}</strong></div>
                </div>
                <div class="card-footer d-flex justify-content-between">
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
  spinner.classList.remove("d-none");

  let newObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
  };

  let postUrl = `${baseURl}/posts`;

  makeApicall("POST", postUrl, newObj, creatCard, snackbar);
}

function creatCard(body, res) {
  let div = document.createElement("div");
  div.className = "col-md-4 mt-3";

  div.id = res.id;

  div.innerHTML = `
  <div class="card shadow h-100 d-flex flex-column">
  <div class="card-header bg-primary">
  <div >${body.title}</div>
  </div>
  <div class="card-body">
    <div>Email : ${body.body}</div>
    

    <div><strong>${body.userId}</strong></div>
  </div>
  <div class="card-footer d-flex justify-content-between">
    <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>

    <button class="btn btn-light disableBtn" onclick="onDelete(this)"><i class="fa-solid  fa-2x text-danger fa-trash"></i></button>
  </div>
</div>
  
  `;

  cardContainer.prepend(div);
  commentForm.reset();
  snackbar(`New post add with id ${res.id} successfully.`, "success");
  spinner.classList.add("d-none");
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-4").id;
  localStorage.setItem("editId", editId);

  let editUrl = `${baseURl}/posts/${editId}`;
  makeApicall("GET", editUrl, null, patchData, snackbar);
}

function patchData(res) {
  let editObj = res;

  title.value = editObj.title;
  body.value = editObj.body;
  userId.value = editObj.userId;

  editBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");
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
}

function updateCard(body) {
  let updateId = localStorage.getItem("editId");
  let div = document.getElementById(updateId);

  div.innerHTML = `
  <div class="card shadow h-100 d-flex flex-column">
  <div class="card-header bg-primary">
  <div  >${body.title}</div>
  </div>
  <div class="card-body">
    <div>Email : ${body.body}</div>
    <div><strong>${body.userId}</strong></div>
  </div>
  <div class="card-footer d-flex justify-content-between ">
    <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>

    <button class="btn btn-light disableBtn " onclick="onDelete(this)"><i class="fa-solid fa-2x text-danger fa-trash"></i></button>
  </div>
</div>
  `;

  editBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");

  commentForm.reset();

  snackbar(`Post  update successfully.`, "success");
}

function onDelete(ele) {
  let deleteId = ele.closest(".col-md-4").id;
  localStorage.setItem("deleteId", deleteId);

  let deleteUrl = `${baseURl}/posts/${deleteId}`;

  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      makeApicall("DELETE", deleteUrl, null, deleteCard, snackbar);
    } else {
      snackbar("something wents wrong...", "error");
    }
  });
}

function deleteCard() {
  let deleteId = localStorage.getItem("deleteId");
  document.getElementById(deleteId).remove();
  snackbar(`Post delete with id ${deleteId} successfully.`, "success");
}

commentForm.addEventListener("submit", onsubmithandalar);
updateBtn.addEventListener("click", updatehandalar);
