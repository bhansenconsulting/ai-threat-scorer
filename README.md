# AI Competitive Threat Scorer

A lightweight web app for SaaS customer success teams. Paste a customer's company URL and get a Claude-generated score for how exposed that company is to AI-driven competitive disruption — and what that means for renewal confidence.

## What it does

Given a customer's website URL, the app asks Claude to evaluate the company across five dimensions:

- AI in their product
- Revenue and growth health
- Competitive moat strength
- Leadership AI posture
- Customer base stability

It returns an overall 0–100 resilience score, a risk tier (green / amber / red), a plain-language threat summary, and a renewal implication for your CS team.

## Install

```bash
npm install
```

## Configure

Get an Anthropic API key from https://console.anthropic.com/, then create a `.env` file in the project root:

```bash
cp .env.example .env
```

Open `.env` and set:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Run

```bash
node server.js
```

Open http://localhost:3000 in your browser.

## Project structure

```
ai-threat-scorer/
  server.js         Express server + /api/score endpoint
  public/
    index.html      Single-page frontend
  .env              Your API key (not committed)
  .env.example      Template for .env
  package.json
  README.md
```
