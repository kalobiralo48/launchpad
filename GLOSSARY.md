# StarterKit

StarterKit is a full-stack workspace platform combining identity onboarding, multi-theme customization, and a PostgreSQL-backed publishing CMS.

## Language

**Member**:
An authenticated user completing workspace setup, managing preferences, or publishing content within StarterKit.
_Avoid_: Customer, account, client

**Identity Card**:
The live floating preview card showing how a Member appears across StarterKit, including Avatar, Full name, Handle, and membership year.
_Avoid_: Profile widget, preview badge

**Handle**:
The unique lowercase identifier prefixed with `@` (letters, numbers, and underscores only, minimum 3 characters) that routes to and identifies a Member.
_Avoid_: Username slug, tag

**Avatar**:
The circular portrait image stored on the Member record (`user.image`), uploaded via Cloudinary (`JPG`, `PNG`, or `WEBP`, up to 5MB) or synced from OAuth.
_Avoid_: Profile photo, icon, picture

**Onboarding Step**:
A sequential stage in the guided workspace setup flow tracked by a segmented top progress indicator (`Step X of N`) with an option to save progress and enter the dashboard early.
_Avoid_: Tour slide, setup screen

**Subscriber**:
A verified Member who has opted into receiving new blog post alerts via formatted email (`user.blogEmailSubscribed`) or Web Push on one or more registered **Push Devices**.
_Avoid_: Follower, mailing contact

**Push Device**:
A browser service-worker subscription persisted in PostgreSQL (`push_subscription`) tied to a Member (`userId`) for instant desktop or mobile notifications.
_Avoid_: Device token, browser session

**Article Alert**:
A notification broadcast triggered explicitly by an author upon publishing a blog post, delivered asynchronously as a formatted email and/or Web Push payload to eligible Subscribers.
_Avoid_: Blast, marketing campaign
