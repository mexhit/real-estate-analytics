# Real Estate Analytics

A reporting frontend for an operator monitoring scraped real-estate listings in Tirana: how prices move, which neighborhoods are covered, and how the EUR/USD rate shifts.

## Language

**Property Listing**:
A single advertised real-estate offer scraped from a source, with its price, size, and resolved Area.
_Avoid_: Property, listing, ad, post

**Euro Price**:
A Property Listing's price in euros, calculated by the backend from the price the source showed. It is the only price the Operator sees and the one every per-m² figure and price change uses. A Property Listing the backend could not price in euros (unsupported or missing currency) falls back to the price as the source showed it.
_Avoid_: Converted price, price in EUR

**Area**:
A named neighborhood or zone (e.g. "Blloku") that every Property Listing is resolved to.
_Avoid_: Neighborhood, zone, district, location

**Operator**:
The person who uses this frontend to monitor listings and audit the Area roster.
_Avoid_: Admin

**User**:
An account that can sign in. Users are never self-registered: an Admin invites an email, and the invitee sets their own password from the emailed link (`/accept-invite?token=...`). A User is `pending` (invited), `active` or `deactivated`.
_Avoid_: Account, member

**Role**:
What a User may do: `admin` or `user`. Only an `admin` sees and uses the Users screen and Settings.
_Avoid_: Permission, level

**Invitation**:
The single-use emailed link that lets a pending User set a password. It expires; an Admin can resend or revoke it.
_Avoid_: Invite link, signup

**Search**:
A free-text box above the Property Listing table. The Operator types words, and only Property Listings whose title or description contains every word are shown, ignoring case and accents. It is not remembered between visits.
_Avoid_: Query, keyword filter, find

**Search Type**:
A selector inside the Search box that sets how its text is read: `Text` (the default, the Search above), `ID`, or `Provider ID`. `ID` and `Provider ID` are exact: the whole box must equal a Capture's id or the listing's provider id. An `ID` search also finds a listing through an older Capture. It exists so the Operator can find a listing to update when its title and description are no help. Like Search, it combines with every other filter. It is not remembered between visits.
_Avoid_: Query, lookup, search mode

**Rate Alert**:
A User's request to be emailed when a currency's sell rate moves by at least their Margin, up or down. Each User sets one per currency (EUR, USD) on the Alerts screen, off until turned on. Every User can set their own, whatever their Role.
_Avoid_: Notification, subscription

**Margin**:
The smallest sell-rate move, in lek, that triggers a Rate Alert (e.g. 0.2).
_Avoid_: Threshold, points

**Alert Address**:
The email a User chose to receive Rate Alerts at, a different field from their login email. Empty until set; a Rate Alert cannot be turned on without one.
_Avoid_: Notification email, login email
