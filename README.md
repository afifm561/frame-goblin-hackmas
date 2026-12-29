# Frame Goblin
A personal, read-only production planner that turns a messy video-revision board into the next realistic shot-sized task. Built for Fly Hack-mas 2026.
 
The agent observes open GitHub issues through a Sprites GitHub connector, classifies each into a filmmaking stage, keeps blocked items out of the action queue, ranks priorities, fits a 15/30/60-minute session, and returns an action with a verifiable acceptance check. Planning is deterministic and explainable, not a language model pretending to have reviewed video footage. The character is an original CSS goblin, not a copied asset.
 
## Local test
Node.js >=20. No dependencies or keys. Run `npm test`, then `npm start` and visit http://localhost:8080. The default demo uses explicitly synthetic issues.
 
## Fly Sprites 2
Deploy to one Sprite, register the default HTTP service on port 8080 running `node server.mjs`. Set `FRAME_GOBLIN_REPO=owner/approved-public-demo-repo` and `FRAME_GOBLIN_ENABLE_LIVE=1` only after the owner grants a GitHub connector to this one Sprite. Test `sprite-env connectors find github` inside the Sprite. Access only that repository's GET issues endpoint. No tokens in source or Sprite. No write calls, arbitrary repo parameters, public authentication proxy, or external model calls. Public issue metadata is cached for up to two minutes to conserve credits. Keep a new deployment private until the owner approves the demo.
 
## Demo
https://frame-goblin-casdn.sprites.app/

The live board is a deliberately fictional set of film-production tasks in this repository. Each is labeled as a demo. The app reads those real GitHub issue records through the Fly Sprites connector. The synthetic local mode is clearly separate.

## Contest checklist
- [x] Verified running on actual Fly Sprite
- [x] Verified live permitted GitHub connector read
- [ ] Owner-approved social post mentioning @flydotio and form submission
