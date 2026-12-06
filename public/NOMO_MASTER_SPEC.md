# NOMO — MASTER DEVELOPMENT SPECIFICATION

**Project:** Nomo
**Product:** Personal CRM / Personal Memory Management System
**Tagline:** Get to Nomo.
**Product owner:** Aly Saez
**Design collaborator:** Len Reyes
**Architecture:** React + Vite + Node.js + Express.js + MongoDB Atlas
**Application type:** Multi-user Progressive Web Application (PWA)

**Document purpose:** This is the permanent source of truth for the Nomo project. All development sessions, code changes, new features and design decisions must follow this document unless the specification is deliberately updated.

---

# 00 — DEVELOPMENT RULES AND PROJECT MANAGEMENT

## 00.1 Core development principle

Nomo must be developed incrementally.

Do not attempt to complete the entire application in one development session.

Each development session must have a specific objective, and existing working features must be preserved.

The developer or AI coding agent must:

1. Inspect the existing project before modifying anything.
2. Read this master specification.
3. Identify the current development phase.
4. Identify existing working functionality.
5. Implement only the requested changes.
6. Test the affected functionality.
7. Update the project progress documentation.
8. Report completed, incomplete and broken functionality.

Never regenerate the entire project just to implement a small change.

Never replace working components with placeholders.

Never claim functionality is complete without testing it.

## 00.2 Project documentation

Maintain these files in the project root:

- `NOMO_MASTER_SPEC.md` — permanent project specification.
- `NOMO_PROGRESS.md` — development progress and completed phases.
- `NOMO_CHANGELOG.md` — chronological changes.
- `NOMO_DECISIONS.md` — confirmed product and architecture decisions.
- `README.md` — installation, configuration and development instructions.
- `.env.example` — required environment variable names without real secrets.

At the beginning of every development session, inspect the master specification and progress document.

At the end of every session, update the progress document and changelog.

## 00.3 Code customization markers

Use searchable markers throughout the codebase so future modifications are easy to locate.

Required markers:

- `// [NOMO-CONFIG]` — settings and values users may customize.
- `// [NOMO-CHANGEPOINT]` — code locations intended for future modifications.
- `// [NOMO-TODO]` — unfinished functionality.
- `// [NOMO-DECISION]` — important architectural decisions.
- `// [NOMO-SECURITY]` — security-sensitive code.
- `// [NOMO-OFFLINE]` — offline functionality and synchronization.
- `// [NOMO-UI]` — design and interface customization.
- `// [NOMO-INTEGRATION]` — external API integration points.

Example:

```js
// [NOMO-CONFIG]
// Change the default dashboard background here.
export const DEFAULT_BACKGROUND = "warm-cream";

// [NOMO-CHANGEPOINT]
// Modify available dashboard themes here.
export const AVAILABLE_THEMES = [
  "warm-cream",
  "dusty-rose",
  "soft-lavender",
  "midnight",
];
```

Keep customizable settings in centralized configuration files whenever possible instead of scattering hardcoded values throughout the application.

### Finding customization points

Provide these commands in the developer README.

Windows PowerShell:

```powershell
Get-ChildItem -Recurse -Include *.js,*.jsx,*.ts,*.tsx,*.css |
Select-String -Pattern "\[NOMO-CONFIG\]|\[NOMO-CHANGEPOINT\]|\[NOMO-TODO\]"
```

Mac/Linux:

```bash
grep -rnE "\[NOMO-CONFIG\]|\[NOMO-CHANGEPOINT\]|\[NOMO-TODO\]" src server
```

These commands should make it easy to find areas intended for future changes.

---

# 01 — PRODUCT VISION

Nomo is a private personal CRM designed to help people remember, organize and act on meaningful details about someone important to them.

It combines:

- Intelligent note organization.
- Personal preference management.
- Food and recipe records.
- Gift wishlists.
- Important dates.
- Calendar and reminders.
- Cycle tracking.
- Personal albums.
- People profiles.
- Relationship memories.

Nomo is not a social media platform.

There are no public feeds, follower systems or public profiles.

Each user maintains their own private space.

The application should feel effortless. Users should be able to enter information naturally without having to understand complicated database structures, tags or classifications.

The system should organize information through predefined categories, structured fields, metadata, relationships and optional AI assistance.

**The goal is to make Nomo feel intelligent through good engineering, not unnecessary AI dependence.**

---

# 02 — TECHNOLOGY STACK

## Frontend

- React.
- Vite.
- JavaScript or TypeScript.
- React Router.
- CSS Modules or organized component styles.
- A suitable state-management solution.
- Reusable React components.

## Backend

- Node.js.
- Express.js.
- REST API.
- Mongoose for MongoDB data modeling.
- Modular controllers, routes, middleware and services.

## Database

- MongoDB Atlas.
- Structured collections and document relationships.
- Indexed fields.
- User-specific data ownership.
- Appropriate database validation.

## Storage

Use Cloudinary or Amazon S3 for user-uploaded photographs and larger attachments.

MongoDB should store image metadata and storage references rather than large image binaries.

## AI integrations

AI services should be accessed through the Express backend.

Potential providers:

- Google Gemini.
- OpenAI.
- Other compatible providers.

Keep provider integrations modular.

## Offline functionality

- IndexedDB.
- Dexie or another IndexedDB wrapper.
- Service Worker.
- Vite PWA Plugin.
- Workbox.
- Application-level synchronization queue.

## Deployment

- HTTPS-enabled frontend hosting.
- Secure backend hosting.
- MongoDB Atlas.
- Environment variables.
- Production and development environments.

---

# 03 — ARCHITECTURE PRINCIPLES

## 03.1 One source of truth

MongoDB is the permanent cloud database.

IndexedDB is the local offline database.

React components must not independently maintain duplicated copies of the same permanent information.

Use a centralized data-access layer.

## 03.2 Interconnected records

Every category must be able to reference relevant records from other categories.

Examples:

- A note can reference a food record.
- A gift can reference the original conversation where it was requested.
- A calendar event can reference its source note.
- A cycle forecast can reference recorded cycle history.
- A reminder can reference a food, gift or calendar event.
- An album photograph can be linked to a note, person or event.

## 03.3 Reactive interface

When a record changes, every relevant interface must reflect the updated information.

Examples:

- Adding a food updates the food count.
- Creating a note updates Recent Notes.
- Creating a calendar event updates Upcoming Events.
- Completing a reminder updates its status.
- Updating a gift changes the wishlist display.

Do not manually maintain separate dashboard counts.

Derive them from the underlying records.

---

# 04 — DESIGN SYSTEM AND PERSONAL SPACE

Use the supplied mobile and desktop reference images as the visual foundation.

## 04.1 Visual identity

Design direction:

- Warm cream.
- Ivory.
- Dusty rose.
- Muted pink.
- Taupe.
- Charcoal.
- Soft neutral colors.
- Rounded cards.
- Delicate shadows.
- Editorial photographs.
- Clean typography.

The application should feel intimate, elegant and organized.

Avoid generic enterprise CRM designs, excessive gradients and crowded interfaces.

## 04.2 Responsive layouts

Desktop:

- Dark or customizable sidebar.
- Main content area.
- Wide dashboard.
- Horizontal category cards.
- Recent Notes and Quick Reminders panels.

Mobile:

- Compact header.
- Bottom navigation.
- Responsive cards.
- Touch-friendly buttons.
- Mobile-safe spacing.
- Appropriate image scaling.

Tablet:

- Adaptive grid.
- Responsive sidebar.
- Balanced content width.

## 04.3 Personalization

Every user should be able to customize their own Nomo space.

Implement:

- Dashboard background selection.
- Custom background image upload.
- Preset background themes.
- Light and dark themes.
- Accent color selection.
- Optional background blur or overlay.
- Card appearance preferences.
- Dashboard image customization.
- Profile photograph.
- Greeting customization.
- Selected dashboard sections.
- Preferred layout settings.

Background customization must not compromise text readability.

Store personal settings per authenticated user.

Create centralized theme variables and configuration.

## 04.4 Customizable dashboard

Users should be able to select which dashboard sections appear.

Possible widgets:

- Upcoming Events.
- Recent Notes.
- Quick Reminders.
- Favorite Foods.
- Gift Wishlist.
- Cycle Overview.
- Recently Added Memories.

Allow rearranging dashboard widgets where practical.

---

# 05 — HOME DASHBOARD

The dashboard is the overview of the user's personal space.

Include:

- Personalized greeting.
- Current date.
- Search.
- Profile access.
- Hero image.
- Foods card.
- Her Favorites card.
- Gift Ideas card.
- Cycle Tracker card.
- Notes card.
- Album shortcut.
- Upcoming Events.
- Recent Notes.
- Quick Reminders.

All information must be dynamically retrieved from the database.

## 05.1 Recent Notes

Recent Notes is a quick-glance interface.

Display:

- Note title.
- Thumbnail when available.
- Creation or update date.
- Category.

Do not display the entire note body.

The title must be retrieved directly from the saved note.

Clicking a recent note opens the original entry.

Order notes by the selected recent-activity rule.

## 05.2 Upcoming Events

Upcoming Events is a filtered view of Calendar.

Display:

- Event title.
- Date.
- Optional associated person.
- Event category.

Clicking an event opens its calendar record.

## 05.3 Quick Reminders

Quick Reminders must be derived from Calendar reminder records.

Do not create a second independent reminder system.

Display selected upcoming actionable reminders.

Support completion checkboxes and relevant record links.

When a reminder is completed, update its original record.

## 05.4 Dashboard synchronization

Every widget must update when relevant records change.

Use a shared data-access and state-management layer.

Do not hardcode example counts or example events in production.

---

# 06 — FOODS

Create a dedicated Food management section.

Each food record can contain:

- Food name.
- Image.
- Description.
- Why she likes it.
- Taste preferences.
- Texture preferences.
- Ingredients.
- Recipe instructions.
- Restaurant or location.
- Source note.
- Related reminders.
- Related events.
- Tags.
- Creation timestamp.
- Last updated timestamp.

## 06.1 Food classification

Support predefined classifications:

- Craving.
- Favorite.
- Wants to Try.
- Homemade.
- Personally Created.
- Recommended.
- Disliked.

Allow custom tags.

## 06.2 Recipe assistance

Allow users to search the web for recipes when the original note lacks ingredients or preparation instructions.

The user should be able to compare results, select a suitable recipe, edit its contents and save it.

Clearly identify externally sourced information.

Online search is optional and requires connectivity.

Do not overwrite the user's original food preferences.

---

# 07 — HER FAVORITES

Create a visual preference library.

Categories may include:

- Food.
- Drinks.
- Flowers.
- Colors.
- Clothing.
- Fragrances.
- Brands.
- Movies.
- Music.
- Activities.
- Places.
- Personal preferences.
- Other.

Each record supports:

- Name.
- Image.
- Category.
- Description.
- Why she likes it.
- Specific preferences.
- Dislikes.
- Source note.
- Tags.
- Timestamps.

Images may be uploaded by users or selected from an external image search.

Automatically selected images must be labeled as placeholders or externally sourced.

Do not represent placeholder images as actual personal possessions.

---

# 08 — GIFT IDEAS

Create a visual gift wishlist.

Each gift record supports:

- Gift name.
- Image.
- Description.
- Estimated price.
- Purchase URL.
- Category.
- Occasion.
- Request date.
- Purchase deadline.
- Purchase date.
- Source note.
- Original request context.
- Priority.
- Tags.

## 08.1 Request history

Record how the gift was mentioned:

- Direct request.
- Casual mention.
- Photograph shown.
- Link sent.
- Recommendation.
- Independently suggested.

Preserve the original request context.

## 08.2 Purchase states

- Wishlist.
- Considering.
- Planned.
- Purchased.
- Gifted.

Display upcoming occasions and relevant purchase reminders.

---

# 09 — CYCLE TRACKER

Create a dedicated cycle-recording system.

Features:

- Period start date.
- Period end date.
- Historical records.
- Cycle length calculations.
- Estimated next period.
- Calendar visualization.
- Optional notes.
- Optional symptoms.
- Optional reminders.

Clearly distinguish recorded dates from estimated dates.

Use available historical records to calculate estimates.

Do not fabricate missing records.

Do not use an external menstrual tracking API as a requirement.

Cycle data must be treated as highly sensitive.

Do not automatically transmit cycle records to AI services.

## 09.1 Cycle connections

The cycle tracker can connect to:

- Calendar forecasts.
- Optional cycle-related reminders.
- Foods explicitly associated with cycle preferences.
- Dashboard cycle overview.

Example:

A previously recorded food can be associated with a cycle-related preference.

When an upcoming period is estimated, Nomo may suggest a reminder to prepare that food.

Such suggestions must be based on saved associations or user-configured preferences.

Do not make medical claims or assume individual symptoms.

---

# 10 — NOTES AND SMART CAPTURE

Notes are the central capture mechanism of Nomo.

Allow users to:

- Create.
- Edit.
- Delete.
- Search.
- Categorize.
- Attach images.
- Add tags.
- Associate people.
- Link records.
- View history.

Every note must preserve:

- Original text.
- Title.
- Creation date.
- Last modified date.
- Category.
- Tags.
- Attachments.
- Related record IDs.
- Optional AI interpretation.

## 10.1 Original text preservation

The original entry is the historical source.

AI-generated summaries and extracted information must be stored separately.

Never silently rewrite original wording.

Maintain revision history where appropriate.

## 10.2 Smart Capture

Allow a user to enter information naturally.

The system can suggest:

- Category.
- Title.
- Tags.
- Food details.
- Gift requests.
- Important dates.
- Personal preferences.
- Related people.
- Related records.

Users must be able to approve, edit or reject uncertain suggestions.

The application must remain functional without AI.

## 10.3 Add menu inside Notes

The Notes + button should provide actions such as:

- Create Note.
- Add Food.
- Add Favorite.
- Add Gift Idea.
- Create Calendar Event.
- Add Album Photograph.

Creating an item through Notes must create the same underlying record type as creating it through its dedicated category.

Do not implement duplicate record systems for different entry points.

---

# 11 — CALENDAR

Calendar is the central source of truth for dated events and reminders.

Support:

- Birthdays.
- Anniversaries.
- Important dates.
- Planned activities.
- Appointments.
- Gift deadlines.
- Cycle forecasts.
- Personal reminders.

Each event supports:

- Title.
- Description.
- Date.
- Optional time.
- Category.
- Associated person.
- Source note.
- Reminder configuration.
- Recurrence.
- Completion status.

## 11.1 Two event creation methods

Method A:

- Open Calendar.
- Select a date.
- Select Add Event.
- Complete the form.
- Save.

Method B:

- Open Notes.
- Select the + button.
- Select Create Calendar Event.
- Enter the date and details.
- Save.

Both methods must use the same calendar service and database model.

## 11.2 Reminder integration

Quick Reminders is a filtered presentation of saved reminder records.

Calendar is not duplicated by the dashboard.

Support:

- Reminder completion.
- Due dates.
- Optional notification scheduling.
- Source record links.

## 11.3 External calendar integrations

Design the calendar service so external providers can be added later.

Potential integrations:

- Google Calendar.
- Microsoft Outlook Calendar.
- ICS import and export.

Implement the internal Nomo calendar first.

External integrations require explicit account authorization and appropriate OAuth scopes.

Prevent duplicate event creation during synchronization.

---

# 12 — ALBUM

Create a dedicated Album section for storing photographs and personal memories.

The album is a first-class feature, not simply an attachment folder.

## 12.1 Album features

Support:

- Upload photographs.
- Multiple image uploads.
- Album creation.
- Album names.
- Album descriptions.
- Photo captions.
- Photograph dates.
- Custom cover images.
- Image previews.
- Image deletion.
- Album editing.
- Search and filtering.

## 12.2 Album organization

Allow albums such as:

- Memories.
- Dates.
- Travel.
- Food.
- Gifts.
- Special Occasions.
- Personal Moments.
- Custom Albums.

These are suggestions, not mandatory folders.

Users can create their own albums.

## 12.3 Album connections

A photograph can optionally be associated with:

- A note.
- A person.
- A food record.
- A gift.
- A calendar event.

Opening a related record should make the associated photograph accessible.

## 12.4 Image storage

Store original images in secure cloud object storage.

Store metadata and references in MongoDB.

Use optimized thumbnails for the interface.

Allow offline viewing of previously cached or downloaded photographs.

Do not cache every original image automatically.

---

# 13 — PEOPLE

Create a People section for individuals connected to the person being remembered.

Each profile supports:

- Name.
- Photograph.
- Relationship.
- Description.
- Birthday.
- Important dates.
- Notes.
- Preferences.
- Shared memories.
- Associated events.

People can be linked to Notes, Calendar, Album, Food and Gift records.

---

# 14 — GLOBAL SEARCH

Implement search across:

- Notes.
- Foods.
- Favorites.
- Gifts.
- People.
- Calendar.
- Album.

Support:

- Keyword search.
- Category filtering.
- Tag filtering.
- Date filtering.
- Related-person filtering.

Search cached information when offline.

Provide direct navigation to original records.

---

# 15 — INTERCONNECTED DATA SYSTEM

This is a defining architectural requirement.

Nomo must not operate as isolated category pages.

Create reusable data models and services that allow records to reference each other.

Example:

A note mentions a food.

The user approves the extraction.

Nomo creates a Food record linked to the original note.

The food can then be:

- Added to Favorites.
- Associated with a reminder.
- Linked to an album photograph.
- Associated with a calendar event.

Likewise, a gift requested in a conversation should retain the source note.

## 15.1 Central data relationships

Use stable record IDs.

Avoid copying entire records into multiple collections.

Use references for relationships and retrieve the relevant details through the data layer.

Create reusable relationship utilities.

## 15.2 Classification system

Use structured metadata and predefined categories.

AI may suggest tags and classifications, but the application must maintain a consistent taxonomy.

Example:

```js
{
  title: "Papaitan",
  type: "food",
  tags: ["craving", "filipino"],
  sourceNoteId: "note_001",
  relatedEventIds: [],
  createdAt: new Date(),
  updatedAt: new Date()
}
```

Tag names must be normalized.

Avoid duplicate tags caused by inconsistent capitalization or spelling.

## 15.3 Reactive updates

When a record changes:

- Refresh relevant lists.
- Refresh dashboard counts.
- Update connected views.
- Maintain relationships.
- Update search results.

Use appropriate React state management and API data invalidation.

---

# 16 — MULTI-USER ACCOUNTS AND DATA OWNERSHIP

Nomo is intended for multiple independent users.

Each person must have their own private space.

Every user-owned database record must include an ownership identifier.

Example:

```js
{
  userId: authenticatedUser.id,
  title: "Papaitan",
  type: "food"
}
```

The backend must enforce record ownership.

A user must never be able to access another user's private records by manipulating API requests.

Implement:

- User-specific database queries.
- Authorization middleware.
- Ownership checks.
- Private image access.
- Account-specific settings.
- Data export.
- Account deletion.

Design the data model for multi-user use from the beginning.

---

# 17 — OFFLINE-FIRST PWA

Offline support is mandatory.

## 17.1 Web App Manifest

Create `manifest.webmanifest`.

Include:

- Application name.
- Short name.
- Description.
- Start URL.
- Scope.
- Display mode.
- Theme color.
- Background color.
- Application icons.
- Maskable icon.

## 17.2 Service Worker

Use Workbox or the Vite PWA plugin.

Implement:

- Application shell precaching.
- Offline navigation fallback.
- Static asset caching.
- Cache versioning.
- Cache cleanup.
- Update notifications.

Never indiscriminately cache private API responses.

## 17.3 IndexedDB

Use IndexedDB for:

- Local notes.
- Cached records.
- Pending mutations.
- Offline metadata.
- Locally available photographs.

## 17.4 Synchronization

Implement a synchronization queue.

Support:

- Create offline.
- Edit offline.
- Delete offline.
- Retry failed synchronization.
- Prevent duplicate submissions.
- Conflict detection.
- Synchronization status.
- Recovery from interrupted synchronization.

Use stable IDs and mutation identifiers.

Do not silently overwrite conflicting edits.

## 17.5 Offline status

Show:

- Online.
- Offline.
- Synchronizing.
- Pending changes.
- Synchronization error.
- Synchronized.

Never claim a cloud save has completed before the server confirms it.

---

# 18 — SECURITY AND PRIVACY

Implement:

- HTTPS.
- Secure authentication.
- Password hashing.
- Protected API endpoints.
- Authorization middleware.
- Input validation.
- XSS prevention.
- CSRF protection where applicable.
- Rate limiting.
- Secure cookies.
- Security headers.
- Content Security Policy.
- Environment variable secrets.
- Secure file uploads.
- Account deletion.
- Data export.
- Backup and recovery.

Never expose:

- Database credentials.
- AI API keys.
- Storage secrets.
- Authentication secrets.

Cycle information and private conversations require additional privacy protections.

Provide clear privacy controls and explain what information is sent to external AI services.

---

# 19 — AI AND EXTERNAL INTEGRATIONS

AI is an optional enhancement.

Use Express services to communicate with AI providers.

Possible functionality:

- Interpret notes.
- Suggest categories.
- Extract preferences.
- Suggest tags.
- Identify gift requests.
- Suggest related existing records.
- Summarize original entries.

AI must preserve the original note.

AI must distinguish confirmed information from assumptions.

Require user approval for uncertain or consequential modifications.

Do not send sensitive records to external services without appropriate user consent.

All external API credentials must remain server-side.

External integrations must not be required for ordinary application functionality.

---

# 20 — NOTIFICATIONS

Support optional reminders and browser notifications.

Use actual saved Calendar reminder records as the source.

Support:

- Upcoming events.
- Gift deadlines.
- Personal reminders.
- User-configured cycle reminders.

Request notification permission only when appropriate.

Respect browser and operating system notification limitations.

Do not promise background notifications on unsupported platforms.

---

# 21 — LOGIN AND AUTHENTICATION (FINAL DEVELOPMENT PHASE)

IMPORTANT: Authentication is intentionally scheduled for the final development phase.

The developer must be able to enter and work on Nomo during development without repeatedly logging in.

## 21.1 Development access

Implement a development-only access mode.

Use a local mock development identity for testing.

The developer must be able to:

- Open the application.
- Access dashboard pages.
- Create records.
- Edit records.
- Test navigation.
- Test category relationships.
- Test offline functionality.

This mode must not require a real password.

Use an explicit environment configuration such as:

```env
NODE_ENV=development
AUTH_MODE=development
```

The backend must refuse to start in production if development authentication is enabled.

Never expose a development bypass in a production deployment.

Keep user ownership logic in place from the beginning using the mock development identity.

## 21.2 Final login page

Implement authentication only after the major application features have been built and tested.

The login page must follow the Nomo visual identity.

Main tagline:

**Get to Nomo.**

Include:

- Nomo branding.
- Email field.
- Password field.
- Show/hide password.
- Sign-in button.
- Registration link.
- Forgot-password flow.
- Loading states.
- Validation errors.
- Authentication feedback.

Create a matching registration experience.

Use secure authentication with proper password hashing and session management.

Never store plaintext passwords.

## 21.3 Production transition

When authentication is implemented:

- Replace the development identity with the real authenticated user.
- Preserve all data ownership logic.
- Ensure every database request is scoped to the authenticated user.
- Disable development authentication.
- Test account isolation.
- Test logout and session expiration.

---

# 22 — PERFORMANCE AND ACCESSIBILITY

Implement:

- Lazy-loaded images.
- Responsive images.
- Image compression.
- Efficient React rendering.
- Code splitting.
- Pagination.
- Database indexes.
- Loading states.
- Empty states.
- Error handling.
- Keyboard accessibility.
- Touch-friendly controls.
- Accessible labels.
- Sufficient contrast.
- Reduced-motion support.

Target WCAG 2.2 AA.

Target good Core Web Vitals:

- LCP ≤ 2.5 seconds.
- INP ≤ 200 milliseconds.
- CLS ≤ 0.1.

---

# 23 — TESTING AND QUALITY ASSURANCE

Every feature must be tested before being marked complete.

Test:

- Create, read, update and delete.
- Record relationships.
- Search.
- Image uploads.
- Dashboard updates.
- Offline access.
- Offline mutations.
- Synchronization.
- Multi-user isolation.
- Security.
- Responsive layouts.
- Installation.
- Browser compatibility.

Test the application with real data and multiple independent development users.

Do not rely on static mock information for production functionality.

---

# 24 — DEVELOPMENT PHASES

Development must proceed in independent, manageable stages.

## PHASE 1 — Project Foundation

- Initialize React and Vite.
- Establish folder architecture.
- Establish design tokens.
- Set up responsive navigation.
- Set up Express.
- Connect MongoDB Atlas.
- Establish reusable components.
- Establish development identity.
- Set up project documentation.

Deliverable: Working application shell with database connectivity.

## PHASE 2 — Design System and Dashboard

- Implement desktop sidebar.
- Implement mobile navigation.
- Implement personalized greeting.
- Implement dashboard cards.
- Implement hero image.
- Implement Recent Notes layout.
- Implement Upcoming Events layout.
- Implement Quick Reminders layout.
- Implement responsive behavior.

Deliverable: Functional dashboard connected to real data.

## PHASE 3 — Notes

- Notes CRUD.
- Original text preservation.
- Titles.
- Categories.
- Tags.
- Attachments.
- Search.
- Revision history.

Deliverable: Fully functional notes system.

## PHASE 4 — Foods and Favorites

- Food records.
- Recipe information.
- Food tags.
- Favorite records.
- Favorite photographs.
- Record relationships.

Deliverable: Functional food and preference management.

## PHASE 5 — Gift Ideas

- Wishlist.
- Gift images.
- Purchase states.
- Request history.
- Source note relationships.
- Gift reminders.

Deliverable: Functional gift management.

## PHASE 6 — Calendar and Reminders

- Calendar interface.
- Event CRUD.
- Two event creation methods.
- Upcoming Events.
- Quick Reminders.
- Completion states.
- Related records.

Deliverable: One connected calendar and reminder system.

## PHASE 7 — Cycle Tracker

- Cycle records.
- Date calculations.
- Historical records.
- Forecasts.
- Calendar integration.
- Optional reminders.
- Food preference relationships.

Deliverable: Functional private cycle tracker.

## PHASE 8 — Album and People

- Album creation.
- Photograph uploads.
- Album organization.
- Captions.
- Image relationships.
- People profiles.
- Related notes and events.

Deliverable: Personal memories and people management.

## PHASE 9 — Personalization

- Custom backgrounds.
- Themes.
- Accent colors.
- Dashboard customization.
- Profile customization.
- Personal layout preferences.

Deliverable: Individualized Nomo spaces.

## PHASE 10 — Global Integration

- Global search.
- Relationship services.
- Centralized updates.
- Cross-category navigation.
- Consistent dashboard updates.

Deliverable: Fully interconnected application.

## PHASE 11 — Offline PWA

- Manifest.
- Service Worker.
- IndexedDB.
- Offline CRUD.
- Sync queue.
- Conflict handling.
- Installation.
- Offline testing.

Deliverable: Installable offline-capable PWA.

## PHASE 12 — AI and External Integrations

- Smart Capture.
- AI extraction.
- Tag suggestions.
- Recipe search.
- Optional external calendar providers.
- Optional AI-generated recommendations.

Deliverable: Intelligent optional features.

## PHASE 13 — Authentication and Production Security

- Registration.
- Login.
- Password recovery.
- Secure sessions.
- User isolation.
- Production access controls.
- Security testing.
- HTTPS deployment.

Deliverable: Production-ready multi-user Nomo.

## PHASE 14 — Final QA and Deployment

- Performance testing.
- Accessibility testing.
- PWA testing.
- Security review.
- Backup and recovery.
- Browser testing.
- Production deployment.

Deliverable: Publicly accessible Nomo application.

---

# 25 — DEFINITION OF DONE

A feature is complete only when:

1. Its interface is implemented.
2. Its database model exists.
3. Its backend endpoints work.
4. Its data persists after refresh.
5. Its relevant relationships work.
6. Its validation works.
7. Its loading and error states work.
8. Its responsive layout works.
9. Its offline behavior is tested when applicable.
10. Its documentation is updated.

A visually completed screen is not equivalent to a completed feature.

---

# 26 — FINAL PRODUCT STANDARD

Nomo must feel like one coherent application.

The categories are different views of interconnected information, not independent mini-applications.

Users should be able to enter a detail once, retrieve it easily, connect it to other relevant information and turn it into an actionable reminder when appropriate.

The interface should feel simple even when the architecture underneath is sophisticated.

Preserve personal information.

Preserve original conversations.

Keep data organized.

Make customization effortless.

Never sacrifice privacy or data integrity for convenience.

**Nomo: Get to Nomo.**
