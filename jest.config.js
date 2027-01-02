
export default {
    projects: [
        {
            displayName: 'unit',
            testEnvironment: 'node',
            testMatch: [
                '<rootDir>/tests/unit/**/*.test.js'
            ],
            clearMocks: true,
            setupFiles: [
                '<rootDir>/tests/loadEnv.js'
            ],
            extensionsToTreatAsEsm: ['.ts'],
            transform: {
                '^.+\\.[tj]sx?$': [
                    '@swc/jest',
                    {
                        jsc: {
                            target: 'es2022',
                            parser: {
                                syntax: 'typescript'
                            }
                        },
                        module: {
                            type: 'es6'
                        }
                    }
                ]
            }
        },
        {
            displayName: 'integration',
            testEnvironment: 'node',
            testMatch: [
                '<rootDir>/tests/integration/**/*.test.js'
            ],
            clearMocks: true,
            setupFiles: [
                '<rootDir>/tests/loadEnv.js'
            ],
            setupFilesAfterEnv: [
                '<rootDir>/tests/closeDatabase.js'
            ],
            extensionsToTreatAsEsm: ['.ts'],
            transform: {
                '^.+\\.[tj]sx?$': [
                    '@swc/jest',
                    {
                        jsc: {
                            target: 'es2022',
                            parser: {
                                syntax: 'typescript'
                            }
                        },
                        module: {
                            type: 'es6'
                        }
                    }
                ]
            }
        }
    ]
};
