# Playwright AI Agent – SauceDemo

Ein End-to-End-Testautomatisierungs-Framework, das die **Playwright AI Agents** (Planner, Generator, Healer) nutzt, um die [SauceDemo](https://www.saucedemo.com) E-Commerce-Anwendung zu testen. Das Projekt demonstriert, wie KI-gesteuerte Workflows Testfälle planen, generieren und bei Bedarf automatisch heilen können.

## 🚀 Funktionen

- **KI-gestützte Testplanung** – Der *Planner*-Agent erstellt Testpläne aus User Stories oder Anforderungen.
- **Automatische Testgenerierung** – Der *Generator*-Agent übersetzt Testpläne in ausführbaren Playwright-Code (TypeScript).
- **Selbstheilende Tests** – Der *Healer*-Agent erkennt fehlgeschlagene Tests und schlägt Korrekturen vor bzw. repariert Locators automatisch.
- **Page-Object-Modell** – Klare Struktur mit `pages/` für wiederverwendbare Seitenobjekte.
- **Spezifikationen & Tests** – `specs/` enthält die Testpläne (z. B. als Markdown), `tests/` die generierten Testskripte.
- **Edge-Case- & Security-Tests** – Das Framework deckt neben Happy-Paths auch Grenzfälle und sicherheitsrelevante Szenarien ab (siehe Commit-Historie).
- **MCP-Integration** – `.playwright-mcp` Konfiguration für die Anbindung an den Playwright Model Context Protocol Server.

## 📋 Voraussetzungen

- [Node.js](https://nodejs.org/) (Version 18 oder höher)
- npm (im Lieferumfang von Node.js enthalten)
- Ein KI-Assistent, der Playwright AI Agents unterstützt (z. B. Claude Code, VS Code Copilot) – *optional für die Agent-Workflows*

## 🛠️ Installation

1. Repository klonen:
   ```bash
   git clone https://github.com/AminHabdi/Playwright_Ai_Agent_Saucedemo.git
   cd Playwright_Ai_Agent_Saucedemo