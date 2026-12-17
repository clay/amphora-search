'use strict';

module.exports = {
  testEnvironment: 'node',
  verbose: true,
  clearMocks: true,
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  collectCoverage: true,
  collectCoverageFrom: [
    '!coverage/**',
    '!**/node_modules/**',
    '!*.config.js',
    '!index.js',
    '!_book/**',
    '!test/**',
    '**/*.js'
  ],
  coverageDirectory: 'coverage'
};
