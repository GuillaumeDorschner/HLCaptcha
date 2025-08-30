import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests', '<rootDir>/src'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
  },
  // If you use ESM, add:
  // extensionsToTreatAsEsm: ['.ts'],
  // globals: { 'ts-jest': { useESM: true } },
};

export default config;
