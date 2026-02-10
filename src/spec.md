# Specification

## Summary
**Goal:** Support uploading and processing up to 500 photos per browser session with clear limits and reliable large-batch handling.

**Planned changes:**
- Add session-scoped tracking of total photos uploaded/queued, enforcing a hard cap of 500 per browser session across multiple selection batches.
- Block queuing any files that would exceed the 500 limit and show a clear English message explaining the per-session limit.
- Display a persistent counter (e.g., “Session uploads: X / 500”) so users can see remaining capacity.
- Implement a queued upload flow with bounded concurrency to keep the UI responsive for large selections, while preserving per-item status/progress updates.
- Allow removing pending items before upload begins and retrying failed items without breaking the queue; completed uploads continue appearing in the gallery as they finish.

**User-visible outcome:** Users can upload photos in multiple batches up to 500 total per browser session, see a running “X / 500” counter, get a clear message if they try to exceed the limit, and perform large batch uploads without the UI freezing thanks to queued, limited-concurrency uploads.
