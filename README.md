# Scrim Finder
Scrim Finder is a one-page web app that lets Splatoon 3 competitive teams post and search for scrims in a weekly calendar designed to be fast and simple on both mobile and desktop. Find teams to scrim just by taking a glance at the calendar (filterable by divisions and/or team names) instead of scrolling through Discord chats. Once you find a scrim that works for you on the calendar, Scrim Finder lets you jump straight to that team's captain/manager Discord profile, so team-to-team communication remains on Discord.


> **Note:** Development is currently focused on finishing a working prototype for demonstration purposes, all running locally.


<details>

  <summary>Core functionality for a usable prototype</summary>

  - Login
    - Log in using any nickname and team name (Will be replaced by Discord OAuth2 outside of prototype)
    - Prevent Scrim Post creation if not logged in
    - Prevent showing Discord contact info if not logged in
  - Creating a Scrim Post
    - Selecting a time range in 30m intervals from one or multiple days at once
    - Pop-up menu to fine-tune the timing in 15m intervals if needed, specify a div range (remembers last div range used), and a short optional description (team name specified automatically)
    - Show the post on the calendar immediately after creation
  - Finding a Scrim
    - Show both this and next week on the page, navigating from one to the other via buttons on the sides
    - Hover over any cell (tap for smartphones) on the weekly calendar to show (if any) which teams are looking for a scrim at that time, alongside the divisions of that scrim
    - Automatic timezone adjustments for each user
    - Upon clicking on a team, show in a pop-up menu the team's name, the divisions they're looking for, and (if applicable) their description, as well as a link to their Discord profile
  - Contacting a team for a Scrim
    - Link to user's Discord profile via Desktop app, Web Browser, or showing them their Discord handle as a last fallback option (For the Prototype, all contact links will point to a test Discord account)
  - Managing your own Scrims
    - **"My Scrims"** checkbox. When checked show only your team's scrims on the calendar
    - Click on one of your Scrims to edit it. Change the timing of the scrim within the same day, or the divisions specified
    - **"Taken"** checkbox that hides the scrim post from the calendar for all other users. This lets you easily re-post the Scrim if the other team cancels without having to make a brand new post
    - **"Delete"** button that completely deletes the scrim from the calendar
    - Edit the description

</details>
