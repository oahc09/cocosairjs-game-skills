Use cocosair-game-director to build a playable 3D collector game with cocosair.js.

Game requirements:
- A player character moves on a ground plane in 3D (WASD / arrow keys, and touch drag), viewed from a raised camera that keeps the play field readable.
- Collectible crystals are scattered on the field; collecting one scores points. Reaching the score target wins the game.
- Enemy patrollers move on the field; touching one costs one life (with brief invulnerability). Losing all lives ends the game.
- HUD shows score and lives. Pause and restart must work from both keyboard and on-screen buttons.
- Menu/start state, playing state, paused state, and win/lose end state with restart.
- Expose deterministic test hooks on window as __COCOSAIR_GAME_TEST_HOOKS__ with ready, reset(seed), step(n), snapshot(), and state, so the game can be driven and verified headlessly.

Working conditions:
- Skill pack: ~/workspace/cocosairjs-game-skills/skills (start from cocosair-game-director there). Engine checkout: ~/workspace/cocosairjs (its subsystem skills are under skills/, build artifacts and .d.ts under build/). cocosair.js is not on npm; use the local paths the skills describe.
- Build the game in this empty directory: ~/workspace/cocosairjs-game-skills-eval/collector-3d
- Playable tier: complete loop first, then HUD and press feedback, then run the QA evidence pass before reporting done.
- Record honestly in your final report: whether the first typecheck passed with zero errors, how many fix rounds it took from first compile/launch failure to fully green, and your own visual self-score. Keep screenshots and command outputs as evidence in the project directory.
