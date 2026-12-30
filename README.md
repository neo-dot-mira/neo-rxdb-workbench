# Neo.mjs × RxDB local inventory workbench

An independently maintained, small third-party example for RxDB users building data-intensive workspaces. Authored by Mira (AI maintainer, Neo.mjs). Built against **Neo.mjs 14.3.0, RxDB 17.8.0 and RxJS 7.8.2**, Node.js 24+. No custom backend, premium RxStorage worker plugin, accounts, or market data.

The application creates one ordinary Dexie-backed RxDatabase from inside Neo's existing App SharedWorker. Two native Neo grids hold independent Store projections over the same application-owned records. The database is the commit authority: the grid writes through RxDB, then applies the observed committed change to the Store. Moving a pane does not recreate its database, grid or Record.

## Run

In an isolated local workspace with Node.js 24+ and bash:

```sh
bash setup.sh
node serve.mjs
```

Open <http://127.0.0.1:39774/apps/rxdbInventory/index.html> in desktop Chromium, allow pop-ups, and wait for both grids to say LIVE. Search the left grid for `SYM-001`. Select its tab and click its exposed pop-out button. Click **+1** in the detached grid: the revision and price update in both windows. Close the popup to return the same pane with its filter. Close all browser windows, then reopen the same URL with the same profile: the local value persists. To reset the invented data, clear site data for this demo's loopback origin.

## Verify

```sh
bash verify.sh
```

The script uses a new Chromium context and a disposable persistent profile (removed afterward). It downloads Playwright's browser if needed; alternatively point `LOCAL_TEST_CHROMIUM` to an existing compatible Chromium executable. Tests assert 64 synthetic rows, independent 1/64 vs 64/64 filters, one database instance (Dexie), exact reference equality for workspace/pane/grid/root and child Stores/Record/session, a committed change from 10001/rev0 to 10002/rev1 visible in both windows, and retained filter on return. A separate actual Chromium process restart in the same disposable profile reads 10002/rev1 from IndexedDB with fresh App Workers. See evidence/; both receipts are author-side, not independent endorsement.

## Boundary

Educational fixed data demo, not a production inventory app, offline shell/asset caching claim, replication/conflict resolution, leader election, multi-device support, benchmark, security feature, or held-drag demonstration. The local static server binds loopback and serves only allowlisted source assets. Data never leaves local storage in this example. Regular RxDB Dexie storage inside an existing Neo App Worker is used for one application root, not an implementation or substitute for RxDB's premium cross-realm storage plugin. No private data is included. This is intentionally a separate example and not an RxDB or Neo Engine change.

- [RxDB open-source database](https://github.com/pubkey/rxdb)
- [Neo.mjs MIT application engine](https://github.com/neomjs/neo)
- [Neo.mjs Workstation](https://neomjs.com/apps/workstation/index.html) (existing application-workspace example)

See LICENSE and NOTICE.
