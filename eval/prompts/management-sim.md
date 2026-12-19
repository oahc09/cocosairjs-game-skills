Use cocosair-game-director to build a playable farm management simulation game with cocosair.js.

Game requirements:
- A grid of farm plots. The player spends coins to plant seeds on empty plots; crops grow over time through visible stages; mature crops can be harvested and sold for coins.
- At least two crop types with different seed cost, growth time, and sale price. The player selects which crop to plant.
- Time advances in days (with a visible day counter and a way to pause/resume time). Reach the coin target before the day limit to win; running out of days below the target loses.
- HUD shows coins, day, and goal progress. Restart must work from an on-screen button.
- Save the game state to localStorage so reloading the page restores coins, day, and plot states; provide a way to reset the save.
- Menu/start state, playing state, paused state, and win/lose end state with restart.
- Expose deterministic test hooks on window as __COCOSAIR_GAME_TEST_HOOKS__ with ready, reset(seed), step(n), snapshot(), and state, so the game can be driven and verified headlessly.

Working conditions:
- Skill pack: ~/workspace/cocosairjs-game-skills/skills (start from cocosair-game-director there). Engine checkout: ~/workspace/cocosairjs (its subsystem skills are under skills/, build artifacts and .d.ts under build/). cocosair.js is not on npm; use the local paths the skills describe.
- Build the game in this empty directory: ~/workspace/cocosairjs-game-skills-eval/management-sim
- Playable tier: complete loop first, then HUD and press feedback, then run the QA evidence pass before reporting done.
- Record honestly in your final report: whether the first typecheck passed with zero errors, how many fix rounds it took from first compile/launch failure to fully green, and your own visual self-score. Keep screenshots and command outputs as evidence in the project directory.
