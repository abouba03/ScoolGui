// Test script to verify normalizeText function works correctly

function normalizeText(s) {
  if (typeof s !== 'string') return String(s || '');
  // 1) collapse whitespace
  s = s.replace(/\s+/g, ' ').trim();
  // 2) remove spaces right after a backslash (fix: "\\ frac" -> "\frac")
  s = s.replace(/\\\s+/g, '\\');
  // 3) join long spaced-letter runs (sequences like "f r a c a t i o n")
  s = s.replace(/((?:\b[A-Za-z]\s+){3,}[A-Za-z]\b)/g, (m) => m.replace(/\s+/g, ''));
  return s;
}

// Test cases
const testCases = [
  {
    input: 'Quelle est la propriété correcte pour simplifier le quotient f r a c a t i m e s c b t i m e s c ?',
    expected: 'Quelle est la propriété correcte pour simplifier le quotient fracatimescbtimesc ?',
    description: 'Spaced letter run should be joined'
  },
  {
    input: '<span class="ql-formula" data-value="\\ frac{a}{b}"></span>',
    expected: '<span class="ql-formula" data-value="\\frac{a}{b}"></span>',
    description: 'Spaces after backslash should be removed'
  },
  {
    input: 'f  r  a  c  { a } { b }',
    expected: 'f r a c { a } { b }',
    description: 'Multiple spaces should collapse to single space'
  },
  {
    input: '\\\\  sqrt  { x  +  y  }',
    expected: '\\\\sqrt { x + y }',
    description: 'Backslash spaces should be removed, double spaces collapsed'
  },
  {
    input: 'Résolvez l\'équation: <span class="ql-formula" data-value="\\ frac{3x}{4} = 9"></span>',
    expected: 'Résolvez l\'équation: <span class="ql-formula" data-value="\\frac{3x}{4} = 9"></span>',
    description: 'HTML with LaTeX formula'
  }
];

console.log('\n=== NORMALIZETEXT TEST SUITE ===\n');

let passed = 0;
let failed = 0;

testCases.forEach((test, idx) => {
  const result = normalizeText(test.input);
  const isPass = result === test.expected;
  
  if (isPass) {
    console.log(`✓ Test ${idx + 1}: ${test.description}`);
    passed++;
  } else {
    console.log(`✗ Test ${idx + 1}: ${test.description}`);
    console.log(`  Input:    "${test.input}"`);
    console.log(`  Expected: "${test.expected}"`);
    console.log(`  Got:      "${result}"`);
    failed++;
  }
});

console.log(`\n=== RESULTS ===`);
console.log(`Passed: ${passed}/${testCases.length}`);
console.log(`Failed: ${failed}/${testCases.length}`);

process.exit(failed > 0 ? 1 : 0);
