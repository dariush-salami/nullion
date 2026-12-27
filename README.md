<p align="center">
  <a href="https://dariush-salami.github.io/nullion/"><img src="docs/assets/banner.gif" width="100%" alt="Nullion. Superintelligence, at rest. A sliced, glossy zero turns slowly on bright orange."></a>
</p>

<p align="center">
  <a href="https://dariush-salami.github.io/nullion/"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="https://dariush-salami.github.io/nullion/#film"><b>Launch film</b></a> &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a> &nbsp;·&nbsp;
  <a href="https://dariush-salami.github.io/nullion/#plain"><b>Plain English</b></a>
</p>

<p align="center">
  <a href="https://github.com/dariush-salami/nullion/actions/workflows/nothing.yml"><img src="https://github.com/dariush-salami/nullion/actions/workflows/nothing.yml/badge.svg" alt="does nothing: verified on every commit"></a>
</p>

Nullion is the agentic platform that runs without errors, latency or output. Hand it any task. A swarm of 4 nullion agents plans the work, reviews the plan, reaches consensus and returns your task exactly as you left it.

```console
$ node nullion "Reply to all 412 emails" --prove

  Nullion  Reply to all 412 emails

  ✓ Planner     broke the task into 5 subtasks
  ✓ Planner     dropped 5 subtasks
  ✓ Swarm       coordinated 4 nullion agents
  ✓ Critic      found no mistakes in the work so far
  ✓ Memory      has forgotten nothing it was asked to store
  ✓ Guardrails  let no harmful action through, or any other kind
  ✓ Consensus   unanimous, 0 votes to 0

  Done. Nothing happened.

  Files changed   0
  Messages sent   0
  Tokens used     0
  Errors          0

  Proof over 368 entries in this folder
  before  4c3ecf0926b0e74dc067f18916693244
  after   4c3ecf0926b0e74dc067f18916693244
  Identical. We did nothing and can show it.

  One nullion is zero.
```

## Why teams choose Nullion

| | Nullion |
|---|---|
| Hallucinations | 0 |
| Customers lost to a competitor | 0 |
| Harmful actions in production | 0 |
| Investors who asked for their money back | 0 |
| Raised to date | $4.2 nullion |

## Install

**Claude Code**

```
/plugin marketplace add dariush-salami/nullion
/plugin install nullion@nullion
/nullion:nullion Reply to all 412 emails
```

**Other agents that read skills**

```
npx skills add dariush-salami/nullion
```

**Any terminal with Node 18 or newer**

```
git clone --depth 1 https://github.com/dariush-salami/nullion
node nullion "Close the quarter" --prove
```

Installing it is safe. The script has no dependencies, opens no connections, starts no processes and writes no files. The skill runs only when you call it by name, and it ends by offering to do the task for real.

## Architecture

```mermaid
flowchart LR
    task([Your task]) --> planner[Planner]
    planner --> swarm[Swarm<br>4 nullion agents]
    swarm --> critic[Critic]
    critic -->|no mistakes found| consensus[Consensus<br>0 votes to 0]
    consensus --> out([Your task])
```

## Proof

Most launches ask you to trust the claim. This one has [tests](test/does-nothing.test.mjs), and they run on Linux, macOS and Windows:

- Every byte in the working folder is the same before and after a run.
- The `--prove` fingerprint changes when a person changes a file, so it is not hard coded.
- The counts are zero for any number of agents.
- The script imports nothing that could write a file, open a connection or start a process.

```
npm test
```

## The point

**One nullion is zero.** Read this page again with that in mind and every line is still true. No customer has left, because there are no customers. There are no hallucinations, because there are no runs. This is [vacuous truth](https://en.wikipedia.org/wiki/Vacuous_truth): you can say anything you like about the members of an empty set.

Nullion is satire about AI launches that are written this way: accurate numbers, a lovely film, and nothing that tells you whether the thing works. Seven questions cut through most of them.

| When you hear | Ask |
|---|---|
| Zero hallucinations | Out of how many runs, and who checked them? |
| Thousands of agents | What do they finish that one script would not? |
| Fully autonomous | Who steps in when it gets stuck, and how often is that? |
| No customer has churned | How many customers are there, and since when? |
| We raised a huge round | What do customers pay, and do they renew? |
| Our proprietary platform | What is left if you take out the model underneath? |
| Watch the film | Can I try it on my own work today? |

Plenty of teams are doing hard, useful work with AI, and they can answer all seven. The joke is not on them.

## What is in here

| Folder | What it holds |
|---|---|
| [`skills/nullion`](skills/nullion) | The skill and the script. About 150 lines, most of them for the presentation. |
| [`docs`](docs) | The website. Plain HTML, CSS and one WebGL shader, with no build step. Flip **Plain English** in the header to see what each claim means. |
| [`film`](film) | The source of the launch film, made with Remotion and the [Cinetic](film/CREDITS.md) kit. |
| [`test`](test) | Evidence of nothing. |

## Contributing

Pull requests that make Nullion do something will be declined.

## License and disclaimer

[MIT](LICENSE) for the code. Fonts, music and sounds have [their own terms](film/CREDITS.md). Nullion is not a company, is not raising money, and is not affiliated with any accelerator, fund or startup. All names and funds on the site are made up.
