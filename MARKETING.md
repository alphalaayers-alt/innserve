# Public website handoff

## Enquiries

Choose one destination for POST /api/enquiries. Keep all configuration server-side.

- Set INNSERVE_LEAD_WEBHOOK to a private HTTPS endpoint that durably saves enquiries. Optionally set INNSERVE_LEAD_TOKEN for bearer authentication. The endpoint must deduplicate on the Idempotency-Key header, including retries after timeouts. Return HTTP 200 with {"saved":true} after saving or recognising the same saved request. Route demo and advanced plan requests to the appropriate staff member and notify staff from that service.
- On a persistent self-hosted server, INNSERVE_LEAD_DIR can point to a private, writable directory outside public web roots on a filesystem supporting hard links. Each enquiry is one JSON file. Assign someone to monitor this directory or configure a separate notification service. Do not use ephemeral serverless storage for this option.

The webhook takes precedence. Without either setting, development uses the ignored .innserve-leads directory. Production without a destination uses the monitored WhatsApp number. The visitor reviews the prefilled message and sends it in WhatsApp. This handoff emits whatsapp_click and never demo_success. A configured endpoint failure preserves the form for retry. A successful form records an enquiry, never a booked time.

Fields include id, receivedAt, name, mobile, outlet, city, business, language, preferredTime, plan (demo or advanced), outlets and requirements. Keep request bodies out of logs. Configure rate limiting, restricted staff access and a retention process before launch.

## Contact and measurement

The public calling and WhatsApp number is set in src/components/marketing.ts. Set INNSERVE_SUPPORT_HOURS to verified public hours, then rebuild. Confirm hello@innserve.com receives and replies to enquiries before promotion.

The site emits demo_click, demo_start, demo_success and whatsapp_click to window.dataLayer with page and position. No analytics provider loads by default. Record confirmed and attended appointments separately in the lead system.

## Launch checks

1. From mobile and desktop, submit a test enquiry twice rapidly. Verify one record, one success event and a staff notification. Verify retries with the destination unavailable.
2. Confirm plan inclusions, supported devices and languages, cancellation terms, retention and service areas with the business before publishing further claims.
3. After deployment, verify www.innserve.in redirects and social previews, submit /sitemap.xml in Search Console and test the production URLs with PageSpeed Insights.
