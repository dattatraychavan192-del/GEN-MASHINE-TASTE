const cl = console.log;

let baseUrl = "https://jsonplaceholder.typicode.com";

const formControl = document.getElementById("formControl");
const title = document.getElementById("title");
const userId = document.getElementById("userId");
const completed = document.getElementById("completed");
const editBtn = document.getElementById("editBtn");
const updateBtn = document.getElementById("updateBtn");
const cardContainer = document.getElementById("cardContainer");

let todoArr = [];

const spinner = document.getElementById("spinner");
function snackbar(msg, icon) {
  swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

function makeApicall(method, url, body = null, successCb, errorCb) {
  spinner.classList.remove("d-none");

  let xhr = new XMLHttpRequest();

  xhr.open(method, url);
  xhr.send(body ? JSON.stringify(body) : null);
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status <= 299) {
      let res = JSON.parse(xhr.response);
      if (method === "GET" && Array.isArray(res)) {
        successCb(res.reverse());
      } else if (method === "POST") {
        body.id = res.id;
        successCb(body);
      } else if (method === "PUT") {
        successCb(body);
      } else if (method === "GET") {
        successCb(res);
      } else {
        successCb();
      }
      spinner.classList.add("d-none");
    } else {
      snackbar("something wents wrong", "error");
    }
  };
}

makeApicall("GET", `${baseUrl}/todos`, null, creatpost, snackbar);

function creatpost(arr) {
  let result = "";
  arr.forEach((ele) => {
    result += `
        
        <div class="col-md-4 mt-4" id=${ele.id}>
        <div class="card h-100">
          <div class="card-header">${ele.title}</div>
          <div class="card-body">
            <div>${ele.completed}</div>
            <p>${ele.userId}</p>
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

function onSubmit(ele) {
  ele.preventDefault();
  spinner.classList.remove("d-none");

  let newObj = {
    title: title.value,
    completed: completed.value,
    userId: userId.value,
  };

  todoArr.push(newObj);
  let postUrl = `${baseUrl}/todos`;

  makeApicall("POST", postUrl, newObj, singleCard, snackbar);
}
function singleCard(res) {
  let div = document.createElement("div");
  div.className = "col-md-4 mt-4";
  div.id = res.id;

  div.innerHTML = `
  <div class="card h-100">
  <div class="card-header">${res.title}</div>
  <div class="card-body">
    <div>${res.completed}</div>
    <p>${res.userId}</p>
  </div>
  <div class="card-footer d-flex justify-content-between">
    <button
      class="btn btn-sm btn-primary text-primary bg-light border-rounded border-primary" onClick="onEdit(this)"
    >
      Edit
    </button>
    <button
      class="btn btn-sm btn-primary text-danger bg-light border-rounded border-danger" onClick="onDelete(this)"
    >
      Delete
    </button>
  </div>
</div>
    
    `;

  cardContainer.prepend(div);
  spinner.classList.add("d-none");
  formControl.reset();
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-4").id;
  localStorage.setItem("editId", editId);

  let editUrl = `${baseUrl}/todos/${editId}`;

  makeApicall("GET", editUrl, null, patchData, snackbar);
}

function patchData(res) {
  let EDIT_ID = localStorage.getItem("editId");

  title.value = res.title;
  status.value = res.completed;
  userId.value = res.userId;

  editBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");
}

function onUpdate() {
  let updateId = localStorage.getItem("editId");

  let updateObj = {
    title: title.value,
    completed: completed.value,
    userId: userId.value,
  };

  let updateUrl = `${baseUrl}/todos/${updateId}`;

  makeApicall("PUT", updateUrl, updateObj, updatePost, snackbar);
}

function updatePost(updateObj) {
  let updateId = localStorage.getItem("editId");

  let div = document.getElementById(updateId);

  div.innerHTML = `
  <div class="card h-100">
  <div class="card-header">${updateObj.title}</div>
  <div class="card-body">
    <div>${updateObj.completed}</div>
    <p>${updateObj.userId}</p>
  </div>
  <div class="card-footer d-flex justify-content-between">
    <button
      class="btn btn-sm btn-primary text-primary bg-light border-rounded border-primary" onClick="onEdit(this)"
    >
      Edit
    </button>
    <button
      class="btn btn-sm btn-primary text-danger bg-light border-rounded border-danger" onClick="onDelete(this)"
    >
      Delete
    </button>
  </div>
</div>`;

  updateBtn.classList.add("d-none");
  editBtn.classList.remove("d-none");

  formControl.reset();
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
      let deleteId = ele.closest(".col-md-4").id;
      localStorage.setItem("deleteId", deleteId);

      let deleteUrl = `${baseUrl}/todos/${deleteId}`;
      makeApicall("DELETE", deleteUrl, null, onremove, snackbar);
    } else {
    }
  });
}

function onremove() {
  let deleteId = localStorage.getItem("deleteId");
  document.getElementById(deleteId).remove();
}

formControl.addEventListener("submit", onSubmit);
updateBtn.addEventListener("click", onUpdate);
