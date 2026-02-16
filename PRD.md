Product Name: MovieMatch – Smart Movie Discovery Tracker
1. Product Overview
Vision

MovieMatch is a lightweight movie discovery platform designed for casual movie watchers who feel overwhelmed by too many choices and struggle to decide what to watch.

The platform simplifies discovery by:

Personalizing suggestions based on selected genres

Displaying a curated list of ~50 movies

Allowing users to rate movies

Enabling wishlist tracking

Providing a clean, intuitive UI

No login is required. All user data is stored locally in the browser.

2. Target Audience
Primary Users

Casual movie watchers who:

Watch movies occasionally

Feel overwhelmed by too many streaming options

Want simple recommendations

Do not want to create accounts

Prefer minimal friction experiences

3. Problem Statement

Casual movie watchers face decision fatigue due to:

Too many movies across OTT platforms

No simple way to track what they've watched

No lightweight personalization without account creation

Difficulty remembering movies they wanted to watch

4. Goals & Objectives
Primary Goal

Help users quickly discover movies they are likely to enjoy.

Secondary Goals

Allow users to track watched movies

Allow rating history tracking

Allow wishlist management

Provide a clean, intuitive browsing experience

5. Core Features
5.1 Onboarding – Genre Selection

Requirement:

Users must select at least 3 genres before proceeding.

Cannot access movie dashboard until 3+ genres are selected.

Purpose:
To personalize the "Suggestions For You" section.

5.2 Movie Data (50 Movies)

Each movie will contain:

Movie Poster

Movie Name

Genre

Producer

OTT Platform

Duration

Rating (user-generated)

Data will be fetched using TMDB API.

5.3 Movie Card Design

Each movie must appear inside a rectangular box containing:

Top Section:

Movie Poster (icon-style, uniform size)

Below Poster (Text Format):

Movie Name

Genre

Producer

OTT Platform

Duration

⭐ Rating Component (1–5 whole stars)

Add to Wishlist Button

5.4 Rating System

⭐ 1 to 5 stars

Whole numbers only

Clicking a star updates rating instantly

Stored locally (browser storage)

Updates rating history panel

5.5 Wishlist System

“Add to Wishlist” button on each movie card

Toggle functionality (Add / Remove)

Stored locally

Displayed in side panel

5.6 Suggestions For You Section
Logic:

Based ONLY on genres selected during onboarding

Does NOT change after rating

Filters from the 50-movie dataset

Displayed in a separate frame titled:

Suggestions For You

Display:

Same rectangular movie card layout

Shown prominently above the full movie grid

5.7 Side Panel

A fixed side panel containing:

Section 1: Wishlist

List of wishlisted movies

Clickable to scroll to movie

Section 2: Rating History

List of rated movies

Display:

Movie name

Star rating given

6. Layout Structure
Final UI Layout

Top Section

Header (App Name)

Genre Selection (first-time only)

Main Content Area

Suggestions For You (Top Frame)

All Movies Grid (Below Suggestions)

Side Panel (Right Side Fixed)

Wishlist Section

Rating History Section

7. Functional Requirements
FR1: Genre Selection

Must select minimum 3 genres

Proceed button disabled until requirement met

FR2: Movie Grid

Display ~50 movies

Poster icons uniform size

Grid layout responsive

FR3: Rating

Clicking star updates UI immediately

Only integers allowed

Saved to local storage

FR4: Wishlist

Toggle add/remove

Saved to local storage

Side panel updates in real time

FR5: Suggestions Engine

Filter movies by selected genres

Display subset in suggestions frame

8. Non-Functional Requirements

Fast loading (<2s initial load)

Mobile responsive

Clean modern UI

No login system

Local storage persistence

Minimalistic design for casual users

9. Data & API Integration
TMDB API Integration

All movie data will be fetched via TMDB API.

10. Environment Configuration

A separate .env file must be created to securely store the API key.

📁 .env File
VITE_TMDB_API_KEY=0431f0cff720c4dd6df18d42e25c3acb
Requirements:

The .env file must NOT be committed to version control

Accessed using environment variables

Used to fetch movie data from TMDB API

11. Data Storage Strategy

Since no login is required:

Use Browser Local Storage to store:

Selected genres

Wishlist items

Rating history

Individual movie ratings

12. Future Enhancements (Optional)

Dynamic suggestions based on rating behavior

Search functionality

Filter by OTT platform

Dark mode

Trending section

Pagination or infinite scroll

Social sharing

13. Success Metrics

User selects 3+ genres

User rates at least 3 movies

User adds at least 1 movie to wishlist

User spends >5 minutes browsing

Return visits (via local persistence)

✅ Final Product Summary

MovieMatch is a clean, personalized movie discovery platform built for casual users overwhelmed by choice. It simplifies discovery using onboarding genre selection, structured movie cards, and lightweight tracking tools — all without requiring login.

It focuses on:

Simplicity

Personalization

Ease of use

Clean UI

Local data persistence