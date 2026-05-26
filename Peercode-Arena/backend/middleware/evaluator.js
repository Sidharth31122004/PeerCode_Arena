const vm = require('vm');

const TIMEOUT_MS = 5000;

function runJavaScript(code, testCase) {
  const start = Date.now();
  try {
    const logs = [];
    const sandbox = {
      console: {
        log: (...args) => logs.push(args.map(a => JSON.stringify(a)).join(' ')),
        error: (...args) => logs.push(args.map(a => JSON.stringify(a)).join(' '))
      },
      JSON,
      Math,
      Array,
      Object,
      String,
      Number,
      Boolean,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
      Map,
      Set,
      result: undefined
    };

    // Parse input - try JSON first, fallback to raw
    let parsedInput;
    try {
      parsedInput = JSON.parse(testCase.input);
    } catch {
      parsedInput = testCase.input;
    }

    // Build the execution wrapper
    const wrappedCode = `
${code}

// Auto-detect and call the main function
(function() {
  const fnNames = Object.keys(this).filter(k => typeof this[k] === 'function' && !['log','error'].includes(k));
  // Find the user-defined function (last defined)
  const userFns = [];
  const codeLines = \`${code.replace(/`/g, '\\`')}\`;
  const fnMatch = codeLines.match(/function\\s+(\\w+)/g) || [];
  const arrowMatch = codeLines.match(/(?:const|let|var)\\s+(\\w+)\\s*=/g) || [];
  
  let mainFn = null;
  // Try common patterns
  const fnDefs = [...fnMatch.map(m => m.replace('function ', '')), 
                  ...arrowMatch.map(m => m.replace(/(?:const|let|var)\\s+/, '').replace(/\\s*=/, ''))];
  
  for (const name of fnDefs) {
    if (typeof this[name] === 'function') {
      mainFn = this[name];
    }
  }
  
  if (!mainFn) return;
  
  const input = ${JSON.stringify(parsedInput)};
  
  if (Array.isArray(input)) {
    this.result = mainFn(...input);
  } else {
    this.result = mainFn(input);
  }
}).call(this);
`;

    const context = vm.createContext(sandbox);
    vm.runInContext(wrappedCode, context, { timeout: TIMEOUT_MS });

    const runtime = Date.now() - start;
    let actual = sandbox.result;
    
    // Normalize output
    let actualStr;
    if (actual === undefined && logs.length > 0) {
      actualStr = logs[logs.length - 1];
    } else {
      actualStr = JSON.stringify(actual);
    }

    // Normalize expected
    let expectedStr = testCase.expected;
    try {
      const parsed = JSON.parse(testCase.expected);
      expectedStr = JSON.stringify(parsed);
    } catch {}

    const passed = normalizeOutput(actualStr) === normalizeOutput(expectedStr);

    return { passed, actual: actualStr, expected: expectedStr, runtime, error: null };
  } catch (err) {
    const runtime = Date.now() - start;
    if (err.message && err.message.includes('Script execution timed out')) {
      return { passed: false, actual: null, expected: testCase.expected, runtime, error: 'Time Limit Exceeded' };
    }
    return { passed: false, actual: null, expected: testCase.expected, runtime, error: err.message };
  }
}

function normalizeOutput(str) {
  if (str === null || str === undefined) return 'null';
  // Remove whitespace, normalize booleans, sort arrays for set-like comparison isn't needed here
  return String(str).trim().replace(/\s+/g, '');
}

function evaluateCode(code, language, testCases) {
  if (language !== 'javascript') {
    return {
      status: 'Runtime Error',
      testResults: testCases.map(tc => ({
        input: tc.input,
        expected: tc.expected,
        actual: null,
        passed: false,
        error: 'Only JavaScript is supported in the sandbox evaluator',
        runtime: 0
      })),
      passedCount: 0,
      totalCount: testCases.length
    };
  }

  const testResults = [];
  let passedCount = 0;
  let hasRuntimeError = false;
  let errorMessage = null;

  for (const testCase of testCases) {
    const result = runJavaScript(code, testCase);
    testResults.push({
      input: testCase.input,
      expected: testCase.expected,
      actual: result.actual,
      passed: result.passed,
      error: result.error,
      runtime: result.runtime
    });
    if (result.passed) passedCount++;
    if (result.error && result.error !== 'Time Limit Exceeded') {
      hasRuntimeError = true;
      errorMessage = result.error;
    }
  }

  let status;
  if (hasRuntimeError && passedCount === 0) {
    status = errorMessage === 'Time Limit Exceeded' ? 'Time Limit Exceeded' : 'Runtime Error';
  } else if (passedCount === testCases.length) {
    status = 'Accepted';
  } else {
    status = 'Wrong Answer';
  }

  return { status, testResults, passedCount, totalCount: testCases.length };
}

module.exports = { evaluateCode };
