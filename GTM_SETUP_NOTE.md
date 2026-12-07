# Gora Taxi — Google Tag Manager & booking conversion

**For whoever manages the Google Ads / GTM account.**

Container **GTM-5TXR3KZB** is installed on https://gorataxi.com (head snippet +
`<noscript>` fallback, on every page). Nothing else needs to be added to the
site — the rest is configured inside GTM.

## Do not use a URL trigger for the booking conversion

gorataxi.com is a single-page app. Every booking reaches `/booked` through a
client-side navigation, so:

- a **Page View** trigger never fires there;
- `/booked` can be refreshed or reached with the back button, so a **URL**
  trigger would report the same booking again and again;
- a **car-pool** seat booking lands on `/booked` with **no `?id=`**, so a
  trigger matching the id would miss those bookings completely.

## Use this instead

The site pushes a custom event the moment the booking is confirmed by the API:

```js
{
  event:      'booking_success',
  booking_id: 'CB1131365491',   // empty for a car-pool seat
  service:    'cab',            // cab | hire_driver | car_pool
  payment:    'pay_driver',     // pay_driver | online_advance
  currency:   'INR',
  value:      20588             // total fare in rupees; omitted if not known
}
```

It fires **once per booking** — a page refresh does not fire it again.

### In GTM

1. **Trigger** — Custom Event, event name `booking_success`.
2. **Variables** — Data Layer Variables for `value`, `currency`, `booking_id`,
   `service`, `payment`.
3. **Tag** — Google Ads Conversion Tracking:
   - Conversion ID + Label from the Ads account
   - Conversion Value → `{{DLV - value}}`
   - Currency → `{{DLV - currency}}`
   - Transaction ID → `{{DLV - booking_id}}` *(this is what stops Google
     counting a duplicate if the same booking is ever reported twice)*
   - Trigger → the `booking_success` trigger above
4. Keep the **Conversion Linker** tag on All Pages.

Use `service` if cab, hire-a-driver and car-pool should be separate
conversion actions.

### Verifying

GTM Preview / Tag Assistant: make a test booking and you will see
`booking_success` in the event list with the fare in `value`.

Already confirmed on a local copy of the live site:

| path | result |
|---|---|
| Cab booking | `booking_success`, `booking_id: CB1131365491`, `value: 20588` |
| Hire a Driver | `booking_success`, `booking_id: CB1257043539`, `value: 1500` |
| Reload of `/booked` | no second event — no double counting |

## Two things to decide

1. **Conversion ID / Label** — not needed from the developer if you configure
   the Ads tag inside GTM yourself. If you would rather it was hard-coded in
   the site, send both and it can be added.
2. **Container access** — anyone with edit access to GTM-5TXR3KZB can run any
   JavaScript on gorataxi.com. Please keep that list short, and make sure the
   container sits under the client's own Google account rather than an
   agency's.

## Switching it off / changing the container

`NEXT_PUBLIC_GTM_ID` in the site's environment overrides the container id; set
it to an empty value to load no tag at all (useful for a staging copy, so test
bookings never reach the live Ads data).
