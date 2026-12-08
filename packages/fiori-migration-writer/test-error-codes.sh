#!/bin/bash
# Quick test runner for error code tests

echo "Running error code unit tests..."
npm test -- error-code-scenarios.test.ts --coverage --collectCoverageFrom='src/utils/error-codes.ts'

echo ""
echo "Running error code integration tests..."
npm test -- error-code-integration.test.ts

echo ""
echo "✅ All error code tests completed!"
