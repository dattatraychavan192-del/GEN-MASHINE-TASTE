const cl = console.log;

let baseUrl = "https://jsonplaceholder.typicode.com";

const formControl = document.getElementById("formControl");
const name = document.getElementById("name");
const email = document.getElementById("email");
const body = document.getElementById("body");
const userId = document.getElementById("userId");
const editBtn = document.getElementById("editBtn");
const updateBtn = document.getElementById("updateBtn");
const cardContainer = document.getElementById("cardContainer");

function snackbar(msg, icon) {
  Swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

const spinner = document.getElementById("spinner");

function makeApicall(method, url, body = null, successCb, errorCb) {
  spinner.classList.remove("d-none");
  body = body ? JSON.stringify(body) : null;
  let xhr = new XMLHttpRequest();
  xhr.open(method, url);
  xhr.send(body);
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status <= 299) {
      let res = JSON.parse(xhr.response);
      if (method === "GET") {
        successCb(res);
      } else if (method === "POST") {
        let obj = { ...JSON.parse(body), id: res.id };
        successCb(obj);
      } else if (method === "PUT") {
        successCb(JSON.parse(body));
      } else {
        successCb();
      }
    } else {
      snackbar("something went wrong", "error");
    }
    spinner.classList.add("d-none");
  };

  xhr.onerror = function () {
    cl("API FAILED");
  };
}

makeApicall("GET", `${baseUrl}/comments`, null, creatcards, snackbar);

function creatcards(ele) {
  let result = "";
  ele.forEach((ele) => {
    result += `
        <div class="col-md-4 mt-4" id="${ele.id}">
            <div class="card h-100">
            <div class="card-header">${ele.name}</div>
            <div class="card-body">
                <div>${ele.email}</div>
                <div>${ele.body}</div>  
                <div>${ele.postId}</div>
            </div>
            <div class="card-footer d-flex justify-content-between">
            <button
                class="btn btn-sm btn-primary text-primary bg-light border-rounded border-primary" onclick="onEdit(this)"
            >
                Edit
            </button>
            <button
                class="btn btn-sm btn-primary text-danger bg-light border-rounded border-danger" onclick="onDelete(this)"
            >
                Delete
            </button>
            </div>
            </div>

      </div>
        
        
        `;
  });

  cardContainer.innerHTML = result;
}

function onsubmit(ele) {
  ele.preventDefault();
  spinner.classList.remove("d-none");

  let newObj = {
    name: name.value,
    email: email.value,
    body: body.value,
    userId: userId.value,
  };

  let postUrl = `${baseUrl}/comments`;

  makeApicall("POST", postUrl, newObj, creatsinglecard, snackbar);

  snackbar("Card add  Successfully", "success");
}

function creatsinglecard(newObj) {
  let div = document.createElement("div");
  div.className = "col-md-4 mt-4";
  div.id = newObj.id;

  div.innerHTML = `
    
    <div class="card h-100">
    <div class="card-header">${newObj.name}</div>
    <div class="card-body">
      <div>${newObj.email}</div>
      <div>${newObj.body}</div>
      <div>${newObj.userId}</div>
    </div>
    <div class="card-footer d-flex justify-content-between">
    <button
      class="btn btn-sm btn-primary text-primary bg-light border-rounded border-primary" onclick="onEdit(this)"
    >
      Edit
    </button>
    <button
      class="btn btn-sm btn-primary text-danger bg-light border-rounded border-danger" onclick="onDelete(this)"
    >
      Delete
    </button>
  </div>
    
    `;

  cardContainer.prepend(div);
  formControl.reset();
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-4").id;
  localStorage.setItem("editId", editId);

  let editUrl = `${baseUrl}/comments/${editId}`;

  makeApicall("GET", editUrl, null, dataPatch, snackbar);
}

function dataPatch(editObj) {
  ((name.value = editObj.name),
    (email.value = editObj.email),
    (body.value = editObj.body),
    (userId.value = editObj.userId),
    editBtn.classList.add("d-none"));
  updateBtn.classList.remove("d-none");
}

function updateHandalar() {
  let updateId = localStorage.getItem("editId");
  let updateObj = {
    name: name.value,
    email: email.value,
    body: body.value,
    userId: userId.value,
  };

  let updateUrl = `${baseUrl}/comments/${updateId}`;

  makeApicall("PUT", updateUrl, updateObj, updateCard, snackbar);
  formControl.reset();
  snackbar("Card Updated Successfully", "success");
}

function updateCard(updateObj) {
  let updateId = localStorage.getItem("editId");
  let div = document.getElementById(updateId);

  div.innerHTML = `
  <div class="card h-100">
  <div class="card-header">${updateObj.name}</div>
  <div class="card-body">
  <div>${updateObj.email}</div>
  <div>${updateObj.body}</div>
  <div>${updateObj.userId}</div>
  </div>
  <div class="card-footer d-flex justify-content-between">
  <button
  class="btn btn-sm btn-primary text-primary bg-light border-rounded border-primary"
  onclick="onEdit(this)"
  >
  Edit
  </button>
  <button
  class="btn btn-sm btn-primary text-danger bg-light border-rounded border-danger"
  onclick="onDelete(this)"
  >
  Delete
  </button>
  </div>
  </div>
  `;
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
    if (result.isConfirmed) {
      let deleteId = ele.closest(".col-md-4").id;
      localStorage.setItem("deleteId", deleteId);

      let deleteUrl = `${baseUrl}/comments/${deleteId}`;

      makeApicall("DELETE", deleteUrl, null, removeCard, snackbar);
    }
  });
}
function removeCard() {
  let deleteId = localStorage.getItem("deleteId");

  document.getElementById(deleteId).remove();
}
formControl.reset();

updateBtn.classList.add("d-none");
editBtn.classList.remove("d-none");

formControl.addEventListener("submit", onsubmit);
updateBtn.addEventListener("click", updateHandalar);
