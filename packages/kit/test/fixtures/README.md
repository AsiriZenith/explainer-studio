# Test fixtures (snapshot)

`scenarios.json`, `sim.json`, `sim2.json` are a **frozen snapshot** of EP01's generated data
(`<episodes>/ep01-load-balancer/legacy/`, from `tools/legacy-ep01/regen.py`, scratch + 2 scratch-VO scenes, 11943f).
Kit tests read only these files, never the episodes folder. Refresh by copying the three files after a regen
(the oracle compares the TS `simulate()` with the Python reference on the SAME timing, so refresh all three together).
