## ADDED Requirements

### Requirement: Home screen matches the sketch
The system MUST provide a landing screen with a title area and two primary tiles for News and Gradient.

#### Scenario: Open home screen
- **WHEN** the user loads the app
- **THEN** they see a title/header area
- **AND** they see exactly two main destination tiles labeled News and Gradient

### Requirement: AI news briefing
The system MUST let a user generate a readable AI briefing from recent headlines.

#### Scenario: Generate briefing
- **WHEN** the user opens the News screen and requests a briefing
- **THEN** the system fetches recent headlines
- **AND** an OpenRouter model returns a concise structured summary
- **AND** the UI renders themes, notable headlines, and recommended follow-up reads

### Requirement: AI gradient generation
The system MUST let a user create a gradient concept from a mood, topic, or selected headline.

#### Scenario: Generate gradient
- **WHEN** the user enters a prompt or sends a headline into the Gradient screen
- **THEN** the system calls an OpenRouter model
- **AND** returns a palette, gradient CSS, and a short design rationale
- **AND** the UI renders a visible gradient preview and color chips
