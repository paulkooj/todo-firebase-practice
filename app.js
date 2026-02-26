import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  update,
  remove,
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAmVtiyo455mSbN9l85-zKTR0RK3aQZ-TA",
  authDomain: "todo-firebase-practice-2f640.firebaseapp.com",
  databaseURL: "https://todo-firebase-practice-2f640-default-rtdb.firebaseio.com/",
  projectId: "todo-firebase-practice-2f640",
  storageBucket: "todo-firebase-practice-2f640.firebasestorage.app",
  messagingSenderId: "538441686892",
  appId: "1:538441686892:web:6b41d1adbf681da2561d49",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const todosRef = ref(db, "todos");
console.log("Firebase initialized (RTDB):", app.name);

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");

function createTodoElement(text, id, completed = false) {
  const li = document.createElement("li");
  li.className = "todo-item";
  li.dataset.id = id;

  const left = document.createElement("div");
  left.className = "todo-left";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-checkbox";
  checkbox.checked = !!completed;

  const span = document.createElement("span");
  span.className = "todo-text";
  span.textContent = text;
  if (completed) {
    span.classList.add("completed");
  }

  left.appendChild(checkbox);
  left.appendChild(span);

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "todo-btn edit";
  editBtn.textContent = "수정";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "todo-btn delete";
  deleteBtn.textContent = "삭제";

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(left);
  li.appendChild(actions);

  // 완료 체크 → Realtime Database 업데이트
  checkbox.addEventListener("change", async () => {
    try {
      await update(ref(db, `todos/${id}`), {
        completed: checkbox.checked,
      });
    } catch (error) {
      console.error("완료 상태 업데이트 실패:", error);
      checkbox.checked = !checkbox.checked;
    }
  });

  // 수정 → Realtime Database 업데이트
  editBtn.addEventListener("click", async () => {
    const currentText = span.textContent;
    const next = prompt("수정할 내용을 입력하세요.", currentText);
    if (next === null) return;
    const trimmed = next.trim();
    if (!trimmed) {
      alert("내용이 비어 있을 수 없습니다.");
      return;
    }

    try {
      await update(ref(db, `todos/${id}`), {
        text: trimmed,
      });
    } catch (error) {
      console.error("할 일 수정 실패:", error);
      alert("할 일을 수정하는 중 오류가 발생했습니다.");
    }
  });

  // 삭제 → Realtime Database 삭제
  deleteBtn.addEventListener("click", async () => {
    if (!confirm("이 할 일을 삭제할까요?")) return;
    try {
      await remove(ref(db, `todos/${id}`));
    } catch (error) {
      console.error("할 일 삭제 실패:", error);
      alert("할 일을 삭제하는 중 오류가 발생했습니다.");
    }
  });

  return li;
}

function updateEmptyMessage() {
  const existing = document.querySelector(".empty-message");
  if (list.children.length === 0) {
    if (!existing) {
      const p = document.createElement("p");
      p.className = "empty-message";
      p.textContent = "아직 등록된 할 일이 없습니다.";
      list.parentElement.appendChild(p);
    }
  } else if (existing) {
    existing.remove();
  }
}

// Realtime Database 실시간 구독
onValue(
  todosRef,
  (snapshot) => {
    list.innerHTML = "";

    snapshot.forEach((childSnap) => {
      const data = childSnap.val();
      const id = childSnap.key;
      const todoEl = createTodoElement(
        data.text ?? "",
        id,
        Boolean(data.completed)
      );
      list.appendChild(todoEl);
    });

    updateEmptyMessage();
  },
  (error) => {
    console.error("할 일 목록 불러오기 실패:", error);
  }
);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) {
    alert("할 일을 입력해 주세요.");
    return;
  }

  try {
    await push(todosRef, {
      text: value,
      completed: false,
      createdAt: Date.now(),
    });

    input.value = "";
    input.focus();
  } catch (error) {
    console.error("할 일 추가 실패:", error);
    alert("할 일을 저장하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }
});

// 초기 상태 메시지
updateEmptyMessage();

      