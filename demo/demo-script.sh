#!/usr/bin/env bash
# VibeLaunch Demo Script
# Run this to record a demo of VibeLaunch in action.
#
# Prerequisites:
#   - ANTHROPIC_API_KEY set in environment
#   - Node.js 20+ installed
#
# Usage:
#   chmod +x demo/demo-script.sh
#   ./demo/demo-script.sh
#
# For recording, use asciinema:
#   asciinema rec demo.cast -c "./demo/demo-script.sh"

set -e

# Clean up any previous demo output
rm -rf ./demo-saas-dashboard 2>/dev/null || true

echo ""
echo "=== VibeLaunch Demo ==="
echo "Creating a SaaS dashboard project from a plain English description."
echo ""

# Run VibeLaunch
npx tsx bin/vibelaunch.ts init

echo ""
echo "=== Demo Complete ==="
echo "Check the generated project directory for the full output."
