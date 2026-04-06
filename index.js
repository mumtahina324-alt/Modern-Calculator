const exprEl = document.getElementById('expr');
const displayEl = document.getElementById('display');
const keys = document.querySelector('.keys');

let current = '';
let previous = '';
let operator = null;
let resetNext = false;

function updateDisplay(value){
  displayEl.textContent = String(value);
}

function getOperatorSymbol(op){
  switch(op){
    case '*': return '×';
    case '/': return '÷';
    case '+': return '+';
    case '-': return '−';
    default: return op;
  }
}

// Update expression line dynamically
function updateExpression(){
  if(previous && operator){
    exprEl.textContent = current 
      ? `${previous} ${getOperatorSymbol(operator)} ${current}`
      : `${previous} ${getOperatorSymbol(operator)}`;
  } else {
    exprEl.textContent = current || '';
  }
}

function inputDigit(d){
  if(resetNext){ current = ''; resetNext = false; }
  if(d === '.' && current.includes('.')) return;
  if(current === '0' && d !== '.') current = d;
  else current = (current || '') + d;
  updateDisplay(current || '0');
  updateExpression();
}

function handleOperator(op){
  if(current === '' && previous === '') {
    if(op === '-') {
      current = '-';
      updateDisplay(current);
      updateExpression();
    }
    return;
  }

  if(current === '' && previous !== ''){
    operator = op;
    updateExpression();
    return;
  }

  if(previous === ''){
    previous = current || '0';
  } else if(operator){
    previous = String(calc(previous, current || previous, operator));
  }

  operator = op;
  resetNext = true;
  current = '';
  updateDisplay(previous);
  updateExpression();
}

function calc(a,b,op){
  const x = parseFloat(a || '0');
  const y = parseFloat(b || '0');
  switch(op){
    case '+': return +(x+y).toFixed(10);
    case '-': return +(x-y).toFixed(10);
    case '*': return +(x*y).toFixed(10);
    case '/': return y === 0 ? 'Error' : +(x/y).toFixed(10);
  }
  return y;
}

keys.addEventListener('click', e =>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const val = btn.dataset.value;
  const action = btn.dataset.action;

  if(action === 'clear'){
    current = '';
    previous = '';
    operator = null;
    resetNext = false;
    updateDisplay('0');
    updateExpression();
    return;
  }

  if(action === 'plusminus'){
    if(current) current = String(-parseFloat(current));
    else if(previous) previous = String(-parseFloat(previous));
    updateDisplay(current || previous || '0');
    updateExpression();
    return;
  }

  if(action === 'percent'){
    if(current) current = String(parseFloat(current)/100);
    updateDisplay(current || '0');
    updateExpression();
    return;
  }

  if(action === 'equals'){
    if(operator){
      const result = calc(previous, current || previous, operator);
      exprEl.textContent = `${previous} ${getOperatorSymbol(operator)} ${current || previous} =`;
      updateDisplay(result);
      current = String(result);
      previous = '';
      operator = null;
      resetNext = true;
    }
    return;
  }

  if(val && ['+','-','*','/'].includes(val)){
    handleOperator(val);
    return;
  }

  if(val){
    inputDigit(val);
  }
});

// Keyboard support
window.addEventListener('keydown', e =>{
  if((e.key >= '0' && e.key <= '9') || e.key === '.') inputDigit(e.key);
  if(['+','-','*','/'].includes(e.key)) handleOperator(e.key);
  if(e.key === 'Enter') document.querySelector('[data-action="equals"]').click();
  if(e.key === 'Backspace'){
    current = current.slice(0,-1);
    updateDisplay(current || '0');
    updateExpression();
  }
  if(e.key === '%') document.querySelector('[data-action="percent"]').click();
});

// Initialize
updateDisplay('0');
updateExpression();
