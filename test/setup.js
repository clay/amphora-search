'use strict';

// A test that passes without checking anything hides a bug: five of them did here (an
// assertion in a .catch that never ran, a `toHaveBeenCalled` with no parentheses, an
// unreturned `expect(...).resolves`). Every test has to run at least one assertion.
beforeEach(() => {
  expect.hasAssertions();
});
