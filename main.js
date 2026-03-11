// main.js の書き出しイメージ
let currentViewDate = new Date(); // 現在の表示月を保持するオブジェクト

// Dateオブジェクトを作成（実行した瞬間の日時が入る）
const now = new Date();

// 現在の年と月（1〜12）を取得して変数に入れる
let currentYear = now.getFullYear(); 
let currentMonth = now.getMonth() + 1; // JSの月は0から始まる（0=1月）ので、+1する

console.log(`現在は ${currentYear}年 ${currentMonth}月 です`);

// 「次へ」ボタン
document.getElementById('nextMonth').addEventListener('click', () => {
    currentMonth++; // 月を1つ増やす
    if (currentMonth > 12) {
        currentMonth = 1; // 1月へ戻す
        currentYear++;    // 年を1つ増やす
    }
    render(); // ★重要：変数を変えたら必ず再描画！
});

// 「前へ」ボタン
document.getElementById('prevMonth').addEventListener('click', () => {
    currentMonth--; // 月を1つ減らす
    if (currentMonth < 1) {
        currentMonth = 12; // 12月へ戻す
        currentYear--;     // 年を1つ減らす
    }
    render(); // ★重要：変数を変えたら必ず再描画！
});

// ローカルストレージからデータを取得するための「キー」を作成する関数
function getStorageKey() {
    return `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;
    // 結果例: "2024-06"
}

const addButton = document.getElementById('addButton');

addButton.addEventListener('click', () => {
    const nameInput = document.getElementById('itemName');
    const amountInput = document.getElementById('itemAmount');

    // 入力チェック
    if (!nameInput.value || !amountInput.value) return;

    // 保存するデータオブジェクトを作成
    const newItem = {
        id: Date.now(), // 簡易的なユニークIDとしてタイムスタンプを使用
        name: nameInput.value,
        amount: parseInt(amountInput.value)
    };

    // ① 現在の月のデータを取得（なければ空配列）
    const key = getStorageKey();
    const currentData = JSON.parse(localStorage.getItem(key)) || [];

    // ② データを追加して保存
    currentData.push(newItem);
    localStorage.setItem(key, JSON.stringify(currentData));

    // 保存が終わった直後に、画面を最新状態に更新する関数を呼ぶ
    render(); 

    // ③ 入力欄を空にする
    nameInput.value = '';
    amountInput.value = '';

    // TODO: 画面を再描画する関数をここに呼ぶ
    console.log(`${key} に保存しました`, currentData);
});

function render() {
    const key = getStorageKey(); // "2026-03" などを取得
    const data = JSON.parse(localStorage.getItem(key)) || [];

    const monthDisplay = document.getElementById('currentMonthDisplay');
    monthDisplay.textContent = `${currentYear}年${currentMonth}月`;
    
    const listElement = document.getElementById('expenseList');
    const totalElement = document.getElementById('totalAmount');

    // 1. リストを一度空にする（二重に表示されるのを防ぐため）
    listElement.innerHTML = '';

    // 2. 合計金額を計算する
    let total = 0;

    // 3. データの数だけ <li> を作って追加
    data.forEach((item) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.name}</span> 
            <span id="amount-text-${item.id}" onclick="showEditInput(${item.id})" style="cursor: pointer;">
                ${item.amount.toLocaleString()}円
            </span>
            <input type="number" inputmode="numeric" id="edit-input-${item.id}" value="${item.amount}" 
               style="display: none; width: 100px; font-size: 1.2rem;"
               onblur="saveEdit(${item.id})" 
               onkeydown="handleKeyDown(event, ${item.id})">
            <div class="add-on-area">
                + <input type="number" class="add-on-input" id="add-input-${item.id}" placeholder="金額">
                <button onclick="updateItem(${item.id})">足す</button>
            </div>
            <button class="delete-btn" onclick="deleteItem(${item.id})">×</button>
        `;
        listElement.appendChild(li);

        total += item.amount; // 合計に加算
    });

    // 4. 合計金額を画面に反映
    totalElement.textContent = total.toLocaleString(); // 3桁カンマ区切りで見やすく
}

function updateItem(id) {
    // 1. 追記用の入力欄から値を取得
    const addInput = document.getElementById(`add-input-${id}`);
    const addAmount = parseInt(addInput.value);

    // 空っぽだったり数字じゃなければ何もしない
    if (isNaN(addAmount)) return;

    // 2. 現在のデータを取得
    const key = getStorageKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    // 3. 該当するIDのデータを探して、金額を足す
    data = data.map(item => {
        if (item.id === id) {
            // IDが一致したら、今の金額に足し算する
            return { ...item, amount: item.amount + addAmount };
        }
        return item; // 一致しないものはそのまま
    });

    // 4. LocalStorageに保存して再描画
    localStorage.setItem(key, JSON.stringify(data));
    render();
}

function deleteItem(id) {
    // 1. まずは現在の月のデータを取得
    const key = getStorageKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    // 2. 配列の filter メソッドを使って、指定したID以外のデータだけを抽出する
    // 「今持っているID（item.id）が、クリックされたID（id）と一致しないもの」だけを残す
    data = data.filter(item => item.id !== id);

    // 3. フィルタリング後の新しい配列をLocalStorageに保存し直す
    localStorage.setItem(key, JSON.stringify(data));

    // 4. 画面を再描画（これで消えた後のリストが最新の合計と共に表示されます）
    render();
}

// 1. 金額をクリックしたら入力欄を出す
function showEditInput(id) {
    document.getElementById(`amount-text-${id}`).style.display = 'none'; // テキストを隠す
    const input = document.getElementById(`edit-input-${id}`);
    input.style.display = 'inline'; // 入力欄を出す
    input.focus(); // すぐに入力できる状態にする
}

// 2. 入力欄からフォーカスが外れた（決定した）ら保存する
function saveEdit(id) {
    const input = document.getElementById(`edit-input-${id}`);
    const newAmount = parseInt(input.value);

    if (isNaN(newAmount)) {
        render(); // 数字じゃなければ元に戻す
        return;
    }

    const key = getStorageKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    // mapを使って、該当するIDの金額をまるごと書き換える
    data = data.map(item => (item.id === id ? { ...item, amount: newAmount } : item));

    localStorage.setItem(key, JSON.stringify(data));
    render(); // 再描画してカンマ付き表示に戻す
}

// 3. エンターキーを押したときも保存されるようにする
function handleKeyDown(event, id) {
    if (event.key === 'Enter') {
        saveEdit(id);
    }
}

// 金額の入力制限（7桁まで）
const amountInput = document.getElementById('itemAmount');
amountInput.addEventListener('input', (e) => {
    if (e.target.value.length > 7) {
        e.target.value = e.target.value.slice(0, 7); // 7桁を超えたらカット
    }
});

// 項目名の入力制限（10文字まで）
const nameInput = document.getElementById('itemName');
nameInput.addEventListener('input', (e) => {
    if (e.target.value.length > 5) {
        e.target.value = e.target.value.slice(0, 5); // 5文字を超えたらカット
    }
});

// ページ読み込み時に実行される
render();