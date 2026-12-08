# 0035. Allow repository check rules only paths, URLs and the TypeScript parser

Status: Accepted
Date: 2026-12-08

## Context

ADR 0027 makes each repository check a pure rule and a thin command. dependency-cruiser enforced that by naming the modules a rule may not import: `child_process`, `fs`, `fs/promises`, `os` and `process`. A review planted a rule that imported `node:http`, `node:module`, `node:readline` and `node:worker_threads` and read a file through `ts.sys.readFile`, and the checks accepted all of it.

## Decision

- A rule of a repository check may import `path`, `url` and `typescript` and its own folder's modules. Every other Node.js module and every other package is rejected, under any name.
- A rule does not use TypeScript's `sys`, which reads files and the process. An architecture test rejects it outside the commands.

## Alternatives

Adding the planted modules to the list would close this review's gaps and leave the next module open. Banning `typescript` from the rules would move the threshold and syntax rules into their commands, which then could not be tested without files.

## Consequences

A rule that needs another module must say so in an ADR, together with the change to the import rules. The import tests resolve packages from a link to the installed `node_modules` in each fixture.
