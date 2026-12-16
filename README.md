# HeatSense AI

### Know the heat. Understand the risks. Protect yourself.

## 1. Project Overview

HeatSense AI is an environmental health and heat-risk awareness web application designed to help people understand hot weather conditions, assess heat risks, and make informed decisions before spending time outdoors or travelling to another location.

Developed with a focus on Calabar, Nigeria, the application also supports searches for other locations.

It combines weather information, heat-risk screening, and practical safety recommendations to promote awareness and help users take precautions during hot weather.

## 2. Problem Statement

Increasingly hot weather conditions can expose people to health risks such as dehydration, heat exhaustion, and heatstroke.

Students, commuters, outdoor workers, and other people who spend considerable time outdoors may not always know how hot their environment is or how to prepare before travelling.

There is a need for accessible environmental health information that helps people understand heat conditions and make safer everyday decisions.

## 3. Our Solution

HeatSense AI provides a simple platform where users can:

- Check current weather conditions.
- Search for a destination and assess its weather conditions before travelling.
- Understand the level of heat risk.
- Receive practical heat-safety recommendations.
- Monitor their daily water intake.
- Track outdoor exposure time.
- Use a preparation checklist before going outdoors.

The goal is to make heat-risk awareness more accessible and understandable.

## 4. Target Users

HeatSense AI is designed for:

- Students.
- Commuters and travellers.
- Outdoor workers.
- People who engage in outdoor activities.
- Residents of Calabar and other locations experiencing hot weather.

## 5. Key Features

### Weather Dashboard
Displays available weather information, including temperature, humidity, wind conditions, and other relevant environmental data.

### Destination Search
Allows users to search for locations and check weather conditions before travelling.

### Heat-Risk Screening
Uses apparent temperature and configurable screening thresholds to categorise heat conditions into different risk levels.

### Hydration Tracker
Allows users to record their water intake and monitor their daily hydration progress.

### Outdoor Exposure Timer
Helps users keep track of time spent outdoors.

### Preparation Checklist
Provides practical reminders to help users prepare before going outdoors.

### Heat-Safety Assistant
Provides answers to common heat-safety questions and guides users towards practical precautions.

## 6. How It Works

1. Users open the application.
2. They check weather conditions using their current location or search for another destination.
3. The application retrieves available weather information for the selected location.
4. The heat-risk screening feature categorises the conditions.
5. Users can access relevant safety guidance and other tools to help them prepare.

## 7. Technology Stack and Data Sources

The application was developed using Lovable and its supported web development technologies.

Weather information is retrieved from the Open-Meteo API.

Location search uses OpenStreetMap Nominatim and Open-Meteo Geocoding services.

The application also uses browser-based geolocation to help users check conditions around their current location.

## 8. Installation and Setup

Follow these steps to run HeatSense AI locally.

### Prerequisites

- Git
- Bun (JavaScript runtime and package manager)

### 1. Clone the Repository

```bash
git clone https://github.com/blessingikpe340-afk/heatsense-ai.git
```

### 2. Navigate to the Project Directory

```bash
cd heatsense-ai
```

### 3. Install Dependencies

```bash
bun install
```

### 4. Start the Development Server

```bash
bun run dev
```

The application will be available at the local development address displayed in your terminal, usually:

```text
http://localhost:5173
```

### 5. Build for Production

To create a production build, run:

```bash
bun run build
```

To preview the production build locally, run:

```bash
bun run preview
```

## 9. Tools, Technologies and AI Disclosure

### AI-Assisted Development Tools
- **Lovable:** AI-assisted application development, interface generation and code development.
- **ChatGPT:** Project planning, technical guidance, feature refinement, documentation and development support.

### Technologies and Integrations
- **Browser Geolocation API:** Accesses the user's device location with permission.
- **Open-Meteo Weather API:** Retrieves weather information.
- **Open-Meteo Geocoding API:** Supports location searches and geographic coordinates.
- **OpenStreetMap Nominatim:** Supports destination and location searches.
- **Browser Local Storage:** Stores selected user data locally.

### Development and AI Disclosure

AI-assisted tools supported the development of HeatSense AI through interface generation, coding assistance, project refinement, documentation and technical guidance.

However, the project concept, problem identification, feature selection and overall development direction were guided by the project developers.

The Heat-Safety Assistant currently uses prepared question-and-answer materials and matching logic to provide responses to users. It does not currently rely on a live large language model (LLM) to generate answers.

## 10. Hackathon Sprint Contributions

Sprint period: December 14-15, 2026

The following improvements were made to the existing prototype during the official hackathon sprint:

- Improved location search and weather-data retrieval.
- Refined heat-risk screening and clarified configurable temperature thresholds.
- Improved device-location handling and user guidance.
- Improved local data storage and validation.
- Removed mandatory authentication to allow direct access to the application's core features.
- Enhanced the Heat-Safety Assistant's ability to recognise different question variations and spelling differences.
- Improved responses to emergency-related and unsupported questions.
- Added automated tests for the Heat-Safety Assistant's response-matching functionality.

These contributions represent improvements to an existing prototype rather than the creation of every feature from scratch.

## 11. Limitations

- Weather information represents estimates for selected geographic locations and may not reflect exact street-level conditions.
- Heat-risk categories are screening indicators and are not medical diagnoses or official heat-health warnings.
- The hydration tracker depends on information manually entered by users.
- The outdoor exposure timer does not automatically detect sunlight exposure or shade.
- The Heat-Safety Assistant provides prepared responses and is not a substitute for professional medical advice.

## 12. Future Improvements

Potential future improvements include:

- More advanced heat-risk prediction.
- Location-based heat alerts and notifications.
- Improved personalisation of heat-safety recommendations.
- Expanded environmental data integration.
- More advanced AI-powered health education support.

## 13. Live Application

**Try HeatSense AI:**

https://heatwise-travel-compass.lovable.app

## 14. Team Members

Ikpe, Blessing Okon

Ado, Precious Brown

**Project:** HeatSense AI

**Hackathon:** Calabar Build with AI Hackathon 2026

---

*HeatSense AI — Know the heat. Understand the risks. Protect yourself.*
