const display = document.getElementById("dsp");

const para = ["(", ")"];
const optr = ["+", "-", "*", "/"];
const nmbr = ["0","1","2","3","4","5","6","7","8","9"];

// Helpers
const lastChar = () => display.value.slice(-1);
const isNumber = (c) => nmbr.includes(c);
const isOperator = (c) => optr.includes(c);
const isParen = (c) => para.includes(c);

// Append input to display
function appendToDisplay(input) {
    const val = display.value;

    // If length of string is 0
    if (val.length === 0) {
        if (isNumber(input) || input === "-" || isParen(input)) {
            display.value += input;
        }
    }
    // If length of string is 1
    else if (val.length === 1) {
        if (isNumber(input) ||
            (isOperator(input) && isNumber(lastChar())) ||
            (!isParen(lastChar()) && isParen(input))
        ) {
            display.value += input;
        }
    } 
    // If length of string is more than 1
    else {
        if (isOperator(lastChar())) {
            if (isOperator(input)) {
                display.value = val.slice(0, -1) + input;
            } else {
                display.value += input;
            }
        } else if (isParen(lastChar())) {
            if (isNumber(input) || input == '-'){
                display.value += input;
            }
        } else if (val === "Error") {
            display.value = "";
        } else {
            display.value += input;
        }
    }
}

// Delete button
function remove() {
    if (display.value === "Error") {
        display.value = "";
    } else {
        display.value = display.value.slice(0, -1);
    }
}

// AC Button
function clearDisplay() {
    display.value = "";
}

// Calculate button
function calculate() {
    try {
        display.value = myEval(display.value);
    } catch {
        display.value = "Error";
    }
}

// Keyboard input
document.addEventListener("keydown", (e) => {
    const key = e.key;

    if (isNumber(key) || isOperator(key) || isParen(key)) {
        appendToDisplay(key);  
    } 
    else if (key === "Enter") {
        calculate();
    } 
    else if (key === "Backspace") {
        remove();
    } 
    else if (key === "Escape") {
        clearDisplay();
    }
});

// History
let history = JSON.parse(localStorage.getItem("calcHistory")) || [];
updateHistoryUI();

const historyBtn = document.getElementById('historyBtn');
const historyDiv = document.getElementById('history');
// const display = document.getElementById("dsp");

historyBtn.addEventListener('click', () => {
    if (historyDiv.classList.contains('hidden')){
        display.classList.add('hidden');
        historyDiv.classList.remove('hidden');
    } else {
        historyDiv.classList.add('hidden');
        display.classList.remove('hidden');
    };
});

// Append history to local storage
function calculate() {
    try {
        const expression = display.value;
        const result = eval(expression);
        display.value = result;

        // Save to JSON file
        history.push(expression + " = " + result);

        // Keep only last 10
        if (history.length > 10) {
            history.shift();
        }

        // Save to localStorage
        localStorage.setItem("calcHistory", JSON.stringify(history));

        updateHistoryUI();
    } catch {
        display.value = "Error";
    }
}

// Append history into div
function updateHistoryUI() {
    const historyDiv = document.getElementById("history");
    historyDiv.innerHTML = history
        .map(item => `<div>${item}</div>`)
        .join("");
};

// myEval Function
function myEval(expr) {
    expr = expr.replace(/\s+/g, ''); // remove spaces

    // Step 1: tokenize and handle implicit multiplication
    const tokens = [];
    let numberBuffer = '';

    const isDigit = c => /\d/.test(c) || c === '.';
    const isOperator = c => '+-*/'.includes(c);

    for (let i = 0; i < expr.length; i++) {
        const c = expr[i];
        const prevToken = tokens[tokens.length - 1];

        if (isDigit(c)) {
            numberBuffer += c;
        } else {
            if (numberBuffer.length) {
                tokens.push(numberBuffer);
                numberBuffer = '';
            }

            // Insert '*' for implicit multiplication
            if (c === '(') {
                if (prevToken && (!isOperator(prevToken) && prevToken !== '(')) {
                    tokens.push('*');
                }
            } else if (isDigit(c)) {
                if (prevToken === ')') {
                    tokens.push('*');
                }
            } else if (c === ')') {
                if (prevToken && isDigit(prevToken)) {
                    tokens.push('*');
                }
            }

            tokens.push(c);
        }
    }

    if (numberBuffer.length) tokens.push(numberBuffer);

    // Step 2: stack-based evaluation
    const nums = [];
    const ops = [];

    const precedence = op => (op === '+' || op === '-') ? 1 : (op === '*' || op === '/') ? 2 : 0;

    const applyOp = () => {
        const b = nums.pop();
        const a = nums.pop();
        const op = ops.pop();
        switch(op) {
            case '+': nums.push(a + b); break;
            case '-': nums.push(a - b); break;
            case '*': nums.push(a * b); break;
            case '/': nums.push(a / b); break;
        }
    };

    for (let token of tokens) {
        if (!isNaN(token)) {
            nums.push(parseFloat(token));
        } else if (token === '(') {
            ops.push(token);
        } else if (token === ')') {
            while (ops.length && ops[ops.length - 1] !== '(') applyOp();
            ops.pop();
        } else if (isOperator(token)) {
            while (ops.length && precedence(ops[ops.length - 1]) >= precedence(token)) applyOp();
            ops.push(token);
        }
    }

    while (ops.length) applyOp();

    return nums[0];
}