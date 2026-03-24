/**
 * Utilities Module
 * Contains random number generators, math expression builders, and fraction logic.
 */

// Basic random integer generator
export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Generate math question based on mode
export const generateQuestion = (mode) => {
    switch(mode) {
        case 'easy': return generateEasy();
        case 'medium': return generateMedium();
        case 'hard': return generateHard();
        default: return generateEasy();
    }
};

// Easy mode: Basic addition, subtraction, simple multiplication
const generateEasy = () => {
    const ops = ['+', '-', '×'];
    const op = ops[randInt(0, ops.length - 1)];
    
    let num1, num2, answer, explanation;
    
    if (op === '+') {
        num1 = randInt(1, 20); num2 = randInt(1, 20);
        answer = num1 + num2;
    } else if (op === '-') {
        // Ensure no negative negative answers in easy
        num1 = randInt(10, 30); num2 = randInt(1, num1);
        answer = num1 - num2;
    } else {
        num1 = randInt(2, 9); num2 = randInt(2, 9);
        answer = num1 * num2;
    }
    
    const text = `${num1} ${op} ${num2}`;
    explanation = `${text} = ${answer}`;
    
    return { text, answer, explanation, type: 'basic', options: generateOptions(answer, 4) };
};

// Medium mode: 3 numbers, operators testing BODMAS/PMDAS
// Example: a + b × c => b×c first
const generateMedium = () => {
    // Patterns to test BODMAS:
    // 1: a + b × c
    // 2: a × b + c
    // 3: a - b × c (ensure positive result for simplicity)
    const patterns = [
        { op1: '+', op2: '×' },
        { op1: '×', op2: '+' },
        { op1: '-', op2: '×' }
    ];
    
    const p = patterns[randInt(0, patterns.length - 1)];
    let a, b, c, text, answer, explanation;

    b = randInt(2, 9);
    c = randInt(2, 9);
    let multRes = b * c;
    
    if (p.op1 === '+') {
        a = randInt(1, 20);
        answer = a + multRes;
        text = `${a} + ${b} × ${c}`;
        explanation = `${text}<br>= ${a} + ${multRes} <i>(Multiply first)</i><br>= ${answer}`;
    } else if (p.op1 === '×') {
        a = randInt(2, 9); b = randInt(2, 9); c = randInt(1, 20);
        multRes = a * b;
        answer = multRes + c;
        text = `${a} × ${b} + ${c}`;
        explanation = `${text}<br>= ${multRes} + ${c} <i>(Multiply first)</i><br>= ${answer}`;
    } else if (p.op1 === '-') {
        // Ensure a is larger than b*c
        b = randInt(2, 5); c = randInt(2, 5);
        multRes = b * c;
        a = multRes + randInt(1, 20);
        answer = a - multRes;
        text = `${a} - ${b} × ${c}`;
        explanation = `${text}<br>= ${a} - ${multRes} <i>(Multiply first)</i><br>= ${answer}`;
    }

    return { text, answer, explanation, type: 'basic', options: generateOptionsDumb(answer, 4, text) };
};

// Helper: Greatest Common Divisor for fraction simplification
const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);

// Hard mode: Fractions
// Example: 1/2 + 1/4
const generateHard = () => {
    const ops = ['+', '-'];
    const op = ops[randInt(0, 1)];
    
    let num1, den1, num2, den2;
    // Keep denominators small (2, 3, 4, 5, 6, 8, 10)
    const possibleDens = [2, 3, 4, 5, 6, 8, 10];
    
    den1 = possibleDens[randInt(0, possibleDens.length - 1)];
    num1 = randInt(1, den1 - 1); // proper fraction
    
    den2 = possibleDens[randInt(0, possibleDens.length - 1)];
    num2 = randInt(1, den2 - 1); // proper fraction
    
    // For subtraction, ensure result is > 0
    if (op === '-') {
        if ((num1 / den1) < (num2 / den2)) {
            // swap
            [num1, den1, num2, den2] = [num2, den2, num1, den1];
        }
    }
    
    // Calculate answer
    const commonDen = den1 * den2;
    let resNum;
    if (op === '+') {
        resNum = (num1 * den2) + (num2 * den1);
    } else {
        resNum = (num1 * den2) - (num2 * den1);
    }
    
    // Simplify answer
    const divisor = gcd(resNum, commonDen);
    const finalNum = resNum / divisor;
    const finalDen = commonDen / divisor;
    
    const answerObj = { num: finalNum, den: finalDen };
    const text = `<span class="frac"><sup>${num1}</sup>/<sub>${den1}</sub></span> ${op} <span class="frac"><sup>${num2}</sup>/<sub>${den2}</sub></span>`;
    
    let explanation;
    if (den1 === den2) {
        explanation = `${text}<br>= <sup>${num1}${op}${num2}</sup>/<sub>${den1}</sub><br>= <sup>${resNum}</sup>/<sub>${commonDen}</sub>`;
    } else {
        explanation = `${text}<br>Common denominator: ${commonDen}<br>= <sup>${num1*den2}</sup>/<sub>${commonDen}</sub> ${op} <sup>${num2*den1}</sup>/<sub>${commonDen}</sub><br>= <sup>${resNum}</sup>/<sub>${commonDen}</sub>`;
    }
    if (divisor > 1) {
        explanation += `<br>= <sup>${finalNum}</sup>/<sub>${finalDen}</sub> <i>(Simplified)</i>`;
    }

    return { 
        text, 
        answer: answerObj, 
        explanation, 
        type: 'fraction',
        options: generateFractionOptions(answerObj, 4)
    };
};

/**
 * Generate multiple choice options including the correct one
 */
const generateOptions = (correctAnswer, count) => {
    const opts = [correctAnswer];
    while(opts.length < count) {
        // Generate within ±10 of correct answer
        let offset = randInt(-10, 10);
        if (offset === 0) offset = 1;
        let p = correctAnswer + offset;
        if (!opts.includes(p) && p >= 0) opts.push(p);
    }
    return shuffleArray(opts);
};

// Generate "clever" wrong options for BODMAS to catch common mistakes 
const generateOptionsDumb = (correctAnswer, count, textExp) => {
    const opts = [correctAnswer];
    
    // Calculate strict left-to-right to get a trap answer
    // Very crude parser just to generate a trap value
    let trapVal = correctAnswer;
    try {
        let parts = textExp.split(' ');
        if(parts.length === 5) { // a + b × c
            let a = parseInt(parts[0]);
            let op1 = parts[1];
            let b = parseInt(parts[2]);
            let op2 = parts[3];
            let c = parseInt(parts[4]);
            
            if (op1 === '+' && op2 === '×') {
                trapVal = (a + b) * c; // Left to right (WRONG)
            } else if (op1 === '-' && op2 === '×') {
                trapVal = (a - b) * c; // Left to right
            }
        }
    } catch(e) {}

    if (trapVal !== correctAnswer && trapVal > 0) {
        opts.push(trapVal);
    }

    while(opts.length < count) {
        let offset = randInt(-10, 10);
        if (offset === 0) offset = 1;
        let p = correctAnswer + offset;
        if (!opts.includes(p) && p >= 0) opts.push(p);
    }

    return shuffleArray(opts);
};

const generateFractionOptions = (correctObj, count) => {
    const opts = [correctObj];
    
    while(opts.length < count) {
        let nOffset = randInt(-3, 3);
        let dOffset = randInt(-3, 3);
        let n = correctObj.num + nOffset;
        let d = correctObj.den + dOffset;
        if (n <= 0) n = 1;
        if (d <= 0) d = 2; // don't want /0 or /1 for fraction options usually
        
        // simplify generated option to avoid matching correct mathematically
        let div = gcd(n, d);
        n = n/div; d = d/div;
        
        let exists = opts.some(o => o.num === n && o.den === d);
        if(!exists && d !== 1 && n !== d) {
            opts.push({num: n, den: d});
        }
    }
    
    return shuffleArray(opts);
};

export const shuffleArray = (array) => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

// Generic equality checker
export const checkAnswer = (selected, correct, type) => {
    if (type === 'fraction') {
        return selected.num === correct.num && selected.den === correct.den;
    }
    return selected === correct;
};
