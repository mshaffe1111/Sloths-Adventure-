#!/bin/bash
while ! grep -q '^EXIT' /tmp/claude-0/-home-user-Sloths-Adventure-/2cf7b722-5c01-5c4c-aa11-8fba946b879d/scratchpad/lock-check-355e520b.txt 2>/dev/null; do sleep 15; done
cd /home/user/wt/d603f && timeout 3000 npx tsx --test src/game/gen2/dark.test.ts src/game/gen2/darkBots.test.ts src/game/gen2/darkHarness.test.ts > /tmp/claude-0/-home-user-Sloths-Adventure-/2cf7b722-5c01-5c4c-aa11-8fba946b879d/scratchpad/d603-dark-ddda74df.txt 2>&1; echo EXIT $? >> /tmp/claude-0/-home-user-Sloths-Adventure-/2cf7b722-5c01-5c4c-aa11-8fba946b879d/scratchpad/d603-dark-ddda74df.txt
