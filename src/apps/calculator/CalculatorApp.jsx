/*
 * BEGINNER GUIDE: src/apps/calculator/CalculatorApp.jsx
 * This React file defines the CalculatorApp component(s) and their visible UI.
 * Read the JSX below as HTML-like structure; JavaScript above/below it supplies the behaviour.
 * Syllabus topics are marked near the code that actually demonstrates them.
 */

import { useEffect, useRef, useState } from 'react';

// BEGINNER: CalculatorApp()
// This component/function is responsible for the CalculatorApp part of this feature.
// It keeps that task in one place so the surrounding JSX and state logic are easier to understand.
// FEE topics: JavaScript functions, React components/JSX, and the feature-specific
// concepts used below.
export default function CalculatorApp() {
  const [current, setCurrent] = useState('0');
  const [previous, setPrevious] = useState(null);
  const [operator, setOperator] = useState(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [expression, setExpression] = useState('');

  const opMap = { '÷': '/', '×': '*', '−': '-', '+': '+' };

  function formatNumber(n) {
    if (!isFinite(n)) return 'Error';
    const clean = Number(n.toPrecision(12));
    return String(clean);
  }

  function inputNumber(d) {
    if (current === 'Error' || justEvaluated) {
      if (d === '.') {
        setCurrent('0.');
      } else {
        setCurrent(d);
      }
      setJustEvaluated(false);
      return;
    }

    if (d === '.') {
      if (current.includes('.')) return;
      setCurrent(current + '.');
      return;
    }

    if (current === '0') {
      setCurrent(d);
    } else {
      setCurrent(current + d);
    }
  }

  function chooseOperator(op) {
    if (current === 'Error') {
      clearAll();
      return;
    }
    if (operator && previous !== null && !justEvaluated) {
      evaluate();
    }
    setPrevious(current);
    setOperator(op);
    setCurrent('0');
    setJustEvaluated(false);
    setExpression(current + ' ' + op);
  }

  function evaluate() {
    if (operator === null || previous === null) return;

    const a = parseFloat(previous);
    const b = parseFloat(current);
    let result;
    const mathSymbol = opMap[operator];

    if (mathSymbol === '+') result = a + b;
    else if (mathSymbol === '-') result = a - b;
    else if (mathSymbol === '*') result = a * b;
    else if (mathSymbol === '/') {
      if (b === 0) result = NaN;
      else result = a / b;
    } else result = b;

    setCurrent(formatNumber(result));
    setPrevious(null);
    setOperator(null);
    setJustEvaluated(true);
    setExpression('');
  }

  function clearAll() {
    setCurrent('0');
    setPrevious(null);
    setOperator(null);
    setJustEvaluated(false);
    setExpression('');
  }

  function backspace() {
    if (justEvaluated) {
      clearAll();
      return;
    }
    if (current.length > 1) {
      setCurrent(current.slice(0, -1));
    } else {
      setCurrent('0');
    }
  }

  function percent() {
    setCurrent(formatNumber(parseFloat(current) / 100));
  }

  function handleClick(e) {
    const btn = e.target.closest('button');
    if (!btn) return;

    const numberValue = btn.getAttribute('data-calc-num');
    const operatorValue = btn.getAttribute('data-calc-op');
    const actionValue = btn.getAttribute('data-calc-action');

    if (numberValue !== null) {
      inputNumber(numberValue);
    } else if (operatorValue !== null) {
      chooseOperator(operatorValue);
    } else if (actionValue === 'decimal') {
      inputNumber('.');
    } else if (actionValue === 'clear') {
      clearAll();
    } else if (actionValue === 'backspace') {
      backspace();
    } else if (actionValue === 'percent') {
      percent();
    } else if (actionValue === 'equals') {
      evaluate();
    }
  }

  // Keyboard support: digits, + - * /, Enter / =, Backspace, Escape, %
  const keyHandlerRef = useRef(null);
  keyHandlerRef.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key;
    if (/^[0-9]$/.test(k)) inputNumber(k);
    else if (k === '.') inputNumber('.');
    else if (k === '+') chooseOperator('+');
    else if (k === '-') chooseOperator('−');
    else if (k === '*' || k === 'x') chooseOperator('×');
    else if (k === '/') chooseOperator('÷');
    else if (k === 'Enter' || k === '=') evaluate();
    else if (k === 'Backspace') backspace();
    else if (k === 'Escape') clearAll();
    else if (k === '%') percent();
    else return;
    e.preventDefault();
  };
  useEffect(() => {
    const onKey = (e) => keyHandlerRef.current && keyHandlerRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="mainpage-window mainpage-window--calculator">
      <header className="mainpage-window-bar">
        <h2 className="mainpage-window-title">Calculator</h2>
      </header>
      <div className="mainpage-window-body mainpage-calculator-body">
        <div className="mainpage-calc-display">
          <div className="mainpage-calc-expression" id="mainpage-calc-expr">
            {expression || ' '}
          </div>
          <div className="mainpage-calc-result" id="mainpage-calc-result">
            {current}
          </div>
        </div>
        <div className="mainpage-calc-grid" onClick={handleClick}>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--fn"
            data-calc-action="clear"
          >
            C
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--fn"
            data-calc-action="backspace"
          >
            ⌫
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--fn"
            data-calc-action="percent"
          >
            %
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--op"
            data-calc-op="÷"
          >
            ÷
          </button>
          <button className="mainpage-calc-btn" data-calc-num="7">
            7
          </button>
          <button className="mainpage-calc-btn" data-calc-num="8">
            8
          </button>
          <button className="mainpage-calc-btn" data-calc-num="9">
            9
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--op"
            data-calc-op="×"
          >
            ×
          </button>
          <button className="mainpage-calc-btn" data-calc-num="4">
            4
          </button>
          <button className="mainpage-calc-btn" data-calc-num="5">
            5
          </button>
          <button className="mainpage-calc-btn" data-calc-num="6">
            6
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--op"
            data-calc-op="−"
          >
            −
          </button>
          <button className="mainpage-calc-btn" data-calc-num="1">
            1
          </button>
          <button className="mainpage-calc-btn" data-calc-num="2">
            2
          </button>
          <button className="mainpage-calc-btn" data-calc-num="3">
            3
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--op"
            data-calc-op="+"
          >
            +
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--wide"
            data-calc-num="0"
          >
            0
          </button>
          <button className="mainpage-calc-btn" data-calc-action="decimal">
            .
          </button>
          <button
            className="mainpage-calc-btn mainpage-calc-btn--equals"
            data-calc-action="equals"
          >
            =
          </button>
        </div>
      </div>
    </div>
  );
}
