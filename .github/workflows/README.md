# GitHub Actions: what the YAML cannot say

## Lockfile

`actions.lock` pins every action's commit, transitive ones included, so readable tags in `uses:` are fine. **Require lockfile** is active: a workflow missing from the lockfile fails with `startup_failure`. Never hand-edit it. After changing a workflow, run `gh actions-lock` (extension: `gh extension install github/gh-actions-lock`); `--relock` moves a floating ref, so review every changed SHA. Pre-commit (`--verify-local`) and [`actions-lock.yml`](./actions-lock.yml) (`--verify`) fail on a stale lockfile. The lockfile skips reusable workflow calls (pin those by full SHA), local `./` actions, and container digests.

## Settings

Repo settings live outside the repo. Read them with `gh api repos/fringe4life/van-life/actions/policies` (Require lockfile) and `gh api repos/fringe4life/van-life/actions/permissions/workflow` (`GITHUB_TOKEN` default: read). Action allowlist: #722.

## Egress firewall

The policy must live at [`.github/egress-firewall.yaml`](../egress-firewall.yaml), outside `workflows/`. When a host is blocked (job summary or `firewall-decisions-*` artifact), add it under `allow` with a comment naming the job or tool. A PR runs under its own edited policy before review; CODEOWNERS only gates the merge (#542).
