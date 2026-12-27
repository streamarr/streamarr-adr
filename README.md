<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/streamarr-lockup-on-dark.svg">
    <img src="./docs/assets/streamarr-lockup-on-light.svg" width="425" alt="Streamarr logo">
  </picture>
</p>

# Streamarr Architecture Decisions

This repository is the canonical home for architecture decisions and diagrams shared across the Streamarr codebases.

[GLOSSARY.md](GLOSSARY.md) defines shared domain terms.

## Decisions

Architecture Decision Records live in [`adr/`](adr/). Start new decisions from [`adr/template.adoc`](adr/template.adoc) and assign the next available repository-wide number.

Diagrams belong beside the decisions they explain. An ADR has at most two diagrams. Commit each diagram's `.excalidraw` source and its rendered `.png` in `adr/diagrams/`, under the same base name.

[AGENTS.md](AGENTS.md) sets the rules for writing and changing an ADR. Agents and people follow the same rules.

## Checks

Install the pinned lint tools once with `npm ci`. CI runs the same checks on every pull request.

- `node --test` runs the lint's tests.
- `node scripts/lint-adrs.mjs` checks every ADR. `--help` lists the rules.

An ADR has at most 1,000 words, counted as a reader sees them in the rendered ADR.

## Working Proposals

Documents in `proposals/` are discussion drafts. They are not accepted architecture decisions and do not supersede ADRs.

None at present.

## Catalog

- [ADR 0001: PostgreSQL Over Embedded Database](adr/0001-postgresql-over-embedded-db.adoc)
- [ADR 0002: GraphQL Over REST](adr/0002-graphql-over-rest.adoc)
- [ADR 0003: Keyset Pagination Over Offset](adr/0003-keyset-pagination.adoc)
- [ADR 0004: ProcessBuilder + FFmpeg Over JNI Bindings](adr/0004-processbuilder-over-jni.adoc)
- [ADR 0005: TDD and Behavior Testing](adr/0005-tdd-and-behavior-testing.adoc)
- [ADR 0006: TMDB Metadata Provider Abstraction](adr/0006-tmdb-metadata-abstraction.adoc)
- [ADR 0007: Transcode-First With Smart Remux](adr/0007-transcode-first-with-smart-remux.adoc)
- [ADR 0008: The Server Generates Every HLS Playlist from Stream Session State](adr/0008-server-generated-hls-playlists.adoc)
- [ADR 0009: Encodes Prefer Hardware AV1 and HEVC, Then H.264, Then Software AV1 and HEVC](adr/0009-h264-plus-av1-codec-strategy.adoc)
- [ADR 0010: Spring Application Events for Service Decoupling](adr/0010-spring-application-events.adoc)
- [ADR 0011: Remove MapStruct](adr/0011-remove-mapstruct.adoc) — superseded by ADR 0040
- [ADR 0012: Filepath URI Encoding](adr/0012-filepath-uri-encoding.adoc)
- [ADR 0013: The Server Decides Each Stream's Output, and a Worker Produces That Output](adr/0013-stream-decision-architecture.adoc)
- [ADR 0014: Services Page Every List through One Shared Pager over Positions, and the GraphQL Adapter Owns Cursors](adr/0014-protocol-agnostic-pagination.adoc)
- [ADR 0015: One Fail-Closed Policy Decides Which Titles a Profile Sees, and Hidden Titles Behave as Absent](adr/0015-authorization-profiles-and-content-controls.adoc)
- [ADR 0016: Sessions Use Rotating Refresh Tokens and Short-Lived Signed Access Tokens](adr/0016-authentication-mechanisms-and-session-security.adoc)
- [ADR 0017: Persisted Playback-Enforcement Lifecycle](adr/0017-playback-enforcement-lifecycle.adoc) — superseded by ADR 0018
- [ADR 0018: Playback Authority Is Checked Live on Every Playback Request, and Stream Sessions Live Only in the Server's Memory](adr/0018-live-playback-authority-and-outbound-workers.adoc)
- [ADR 0019: An Advertised HLS Segment Is a Delivery Obligation That Request-Driven Recovery Meets](adr/0019-recoverable-jit-hls-segment-delivery.adoc)
- [ADR 0020: TMDB Reachability Does Not Gate Aggregate Health](adr/0020-tmdb-reachability-does-not-gate-aggregate-health.adoc)
- [ADR 0021: Device Pairing Follows RFC 8628 Semantics over Streamarr Transport](adr/0021-device-pairing-over-streamarr-transport.adoc)
- [ADR 0022: Accounts Have One Home Household and Profiles Are Portable](adr/0022-single-home-accounts-and-portable-profile-sharing.adoc) — superseded by ADR 0024
- [ADR 0023: `startLetter` Is a Seek Anchor under TITLE Sort](adr/0023-start-letter-seek-pagination.adoc)
- [ADR 0024: Every Account Has One Household and One Personal Profile, and All Authority Derives from the Relationships between Accounts, Households and Profiles](adr/0024-identity-authority-by-relationship.adoc)
- [ADR 0025: Cedar Decides Authorization; PostgreSQL Keeps the Relationships](adr/0025-cedar-decides-authorization.adoc)
- [ADR 0026: Mutations Return Payloads Whose Expected Errors Are Typed Unions; Top-Level Errors Carry Failure](adr/0026-mutation-payloads-and-error-channels.adoc)
- [ADR 0027: Library Operations Are Durable Jobs; a Restart Runs Them Again, and a Stop Leaves the Library Usable](adr/0027-library-operations-are-durable-jobs.adoc)
- [ADR 0028: Credential Attempts Are Journaled and Throttled in PostgreSQL](adr/0028-credential-attempts-are-journaled-and-throttled-in-postgresql.adoc)
- [ADR 0029: The Worker Pins Exact Numbered FFmpeg Releases and Resolves Updates before Building](adr/0029-pin-jellyfin-ffmpeg-releases.adoc)
- [ADR 0030: Credential Attempts Use PostgreSQL Time and Pairing Successes Preserve Failures](adr/0030-credential-budgets-use-shared-time-and-explicit-success-reset.adoc)
- [ADR 0031: Artwork Replacement Uses a Bounded Transaction-Scoped Advisory Lock](adr/0031-transaction-scoped-artwork-replacement-locking.adoc)
- [ADR 0032: Media File Probe Results Are Persisted and Playback Reads Them](adr/0032-media-file-probe-results-are-persisted.adoc)
- [ADR 0033: The Transcode Worker Is a Separate Service and Repository, and the Server Runs No FFmpeg](adr/0033-transcode-worker-is-a-separate-service.adoc)
- [ADR 0034: Release Please Owns Maven Release Versions](adr/0034-release-please-owns-maven-release-versions.adoc)
- [ADR 0035: Worker Sessions Use Plaintext gRPC, and the Mesh Secures Distributed Deployments](adr/0035-worker-uses-spring-boot-and-mesh-transport-security.adoc)
- [ADR 0036: Video Contracts Record Dynamic Range as Probe Facts, and the Server Judges Those Facts When It Decides](adr/0036-video-contracts-share-vocabulary-and-dynamic-range-facts.adoc)
- [ADR 0037: The Worker Cuts Media Segments From FFmpeg's Fragmented MP4 on Standard Output, and HLS Media Segments Are fMP4 Only](adr/0037-worker-delivers-fmp4-segments-from-ffmpeg-stdout.adoc)
- [ADR 0038: Streamarr Removes Media Only When a Finished Scan Confirms Every File Is Missing](adr/0038-scans-remove-media-only-when-files-are-confirmed-missing.adoc)
- [ADR 0039: Durable Catalog Entries Hold Metadata Edits and User Data; Library Items Hold What Scans Produce](adr/0039-catalog-entries-hold-metadata-edits-and-user-data.adoc)
- [ADR 0040: Media Read Resolvers Return DTOs Mapped by MapStruct](adr/0040-media-read-resolvers-return-dtos-mapped-by-mapstruct.adoc)
- [ADR 0041: Scans and Refreshes Admit Tasks Through an Adaptive Concurrency Limit](adr/0041-scans-and-refreshes-admit-tasks-through-an-adaptive-limit.adoc)
- [ADR 0042: GraphQL Subscriptions Keep Queried Screens Current over WebSocket until Token Expiry](adr/0042-graphql-subscriptions-run-over-websocket-until-token-expiry.adoc)
- [ADR 0043: Audio Tracks Are HLS Renditions, and a Stream Session Has One Audio Codec](adr/0043-audio-tracks-and-text-subtitles-are-hls-renditions.adoc)
- [ADR 0044: Encoder Headroom, Measured in Pixel Rate against a Speed Floor, Decides Which Encodes Run](adr/0044-encoder-headroom-and-the-preset-scale.adoc)
- [ADR 0045: In Original, the Server Direct-Plays Each File That the Client Capability Declaration Covers, and Falls Back to HLS](adr/0045-clients-direct-play-covered-files-and-use-platform-players.adoc)
- [ADR 0046: Home Continue Watching Keeps a Cap without Backfill Reads](adr/0046-home-continue-watching-keeps-a-cap-without-backfill-reads.adoc)
- [ADR 0047: Numbering Corrections Follow Parsed Episode Numbers](adr/0047-numbering-corrections-follow-parsed-episode-numbers.adoc)
- [ADR 0048: Clients Keep Live Lists in Their Normalized Cache](adr/0048-clients-keep-live-lists-in-their-normalized-cache.adoc)
- [ADR 0049: A Client Capability Declaration Lists Capability Entries, and an Output Fits Only When One Capability Entry Accepts the Whole Output](adr/0049-capability-declarations-list-entries-and-an-output-fits-one-entry.adoc)
- [ADR 0050: Outside Original, the Viewer's Limits Bind Copies as Well as Encodes, and the Maximum Bitrate Covers Video Plus Audio](adr/0050-viewer-limits-bind-copies-and-quality-tiers-are-picture-boxes.adoc)
- [ADR 0052: A Failed HLS Copy Falls Back to an Encode, and Original Changes to Auto Whenever It Must Encode](adr/0052-a-failed-hls-copy-falls-back-to-an-encode-and-original-changes-to-auto.adoc)
- [ADR 0054: Workers Measure Stream Bitrates Once, and a Video Copy Costs Its Measured Average and Advertises Its Measured Peak](adr/0054-workers-measure-each-stream-bitrate-and-a-copy-advertises-its-measured-peak.adoc)
- [ADR 0055: A Viewer's Audio Delay Is a Playback Session Parameter, and the Server Shifts the Audio Renditions by It](adr/0055-a-viewers-audio-delay-is-a-playback-session-parameter-and-the-server-shifts-the-audio-renditions.adoc)
- [ADR 0056: A Media Title's Profile-Dependent Fields Move under `selectedProfileState`, Which Is Null without a Selected Profile](adr/0056-a-media-titles-profile-dependent-fields-move-under-selected-profile-state.adoc)
- [ADR 0057: The Worker Runs FFmpeg Built from Streamarr's Fork of the Pinned Build](adr/0057-the-worker-runs-ffmpeg-built-from-streamarrs-fork-of-the-pinned-build.adoc)
- [ADR 0058: HEVC Main Encodes Normalize Implied Main 10 Compatibility](adr/0058-hevc-main-encodes-normalize-implied-main-10-compatibility.adoc)
- [ADR 0059: Releases Stay Draft Until Their Notes Are Curated](adr/0059-releases-stay-draft-until-their-notes-are-curated.adoc)
- [ADR 0062: A Worker Sends Each Probe Report in a Call of Its Own, and the Worker Session Carries Only Commands and Events](adr/0062-a-worker-sends-each-probe-report-in-a-call-of-its-own.adoc)
- [ADR 0063: Notifications Are Stored per Recipient as Requests or News](adr/0063-notifications-are-stored-per-recipient-as-requests-or-news.adoc)
- [ADR 0064: Copied Audio Ends Playback at Its Last Media Segment](adr/0064-copied-audio-ends-playback-at-its-last-segment.adoc)
- [ADR 0065: Below the Segment Folder, the Server Deletes Only the Entries That the Segment Store Writes](adr/0065-below-the-segment-folder-the-server-deletes-only-what-the-segment-store-writes.adoc)
- [ADR 0066: The Multivariant Playlist Lists the Encoded Variant Nearest 2000 kb/s First](adr/0066-the-multivariant-playlist-lists-the-encoded-variant-nearest-2000-kbps-first.adoc)
- [ADR 0067: Spring Security Authenticates Accounts with Argon2id Passwords and an Admin-Set MFA Policy](adr/0067-spring-security-authenticates-accounts-with-argon2id-passwords-and-an-mfa-policy.adoc)
- [ADR 0068: Each Client Carries Session Tokens the Way It Can Protect Them](adr/0068-each-client-carries-session-tokens-the-way-it-can-protect-them.adoc)
- [ADR 0069: Transcode Workers Dial Out to the Server, and the Live Worker Session Fences Their Job Attempts](adr/0069-transcode-workers-dial-out-and-the-worker-session-fences-job-attempts.adoc)
- [ADR 0070: A Linked Device Is Registered to One Household and Its Account Session May Only View](adr/0070-a-linked-device-is-registered-to-one-household-and-may-only-view.adoc)
- [ADR 0071: A Share Request Names Its Target Household by a Single-Use Share Code That the Household Issues](adr/0071-a-share-request-names-its-household-by-a-single-use-share-code.adoc)
- [ADR 0072: A Server Shutdown Ends Within a Fixed Budget and Interrupting Durable Work Is Not a Failure](adr/0072-a-server-shutdown-ends-within-a-fixed-budget-and-interrupting-durable-work-is-not-a-failure.adoc)
- [ADR 0073: Native macOS Workers Run on Apple Silicon beside a Server on the Same Mac](adr/0073-native-macos-workers-run-on-apple-silicon-beside-a-server-on-the-same-mac.adoc)
- [ADR 0074: Each Worker Grants a Separate Capacity for Each Kind of Probe Work, and Playback Probes Go First](adr/0074-workers-grant-probe-capacities-and-playback-probes-go-first.adoc)
- [ADR 0075: Worker Contract Changes Stay Wire-Compatible, and the Server Dispatches a New Operation Only to Workers That Advertise It](adr/0075-worker-contract-changes-stay-wire-compatible.adoc)
- [ADR 0076: The Worker Runs FFmpeg and ffprobe in a Kernel Sandbox Limited to the Media Root and Refuses Soft Links](adr/0076-the-worker-runs-ffmpeg-in-a-sandbox-limited-to-the-media-root.adoc)
- [ADR 0077: The Worker Runs as a Spring Boot Application, and Actuator Probes Report Its Health](adr/0077-the-worker-runs-as-a-spring-boot-application-and-actuator-probes-report-its-health.adoc)
- [ADR 0078: Metadata edits are server-wide values layered over provider values, and no refresh discards them](adr/0078-metadata-edits-are-server-wide-values-layered-over-provider-values.adoc)
- [ADR 0079: Watch contributions keep the item and media file they came through, and fix match copies only the corrected item's contributions](adr/0079-watch-contributions-keep-the-item-and-media-file-they-came-through.adoc)
- [ADR 0080: A ServerAdmin Chooses Each Series' Episode Ordering, and Streamarr Only Compares Orderings](adr/0080-a-serveradmin-chooses-each-series-episode-ordering.adoc)
- [ADR 0081: A Media File's Audio Sync Correction Is File State That a ServerAdmin Sets and a Source Change Removes](adr/0081-a-media-files-audio-sync-correction-is-file-state.adoc)
- [ADR 0082: A Worker Refuses to Read a Source Whose Snapshot Differs from the One Its Job Attempt Carries](adr/0082-a-worker-refuses-a-source-whose-snapshot-differs.adoc)
- [ADR 0083: Administration Stays in Streamarr-web, and Television and Mobile Clients Sign In, Select Profiles and Play](adr/0083-administration-stays-in-streamarr-web.adoc)
- [ADR 0084: GraphQL Rejects Unauthenticated Requests, Including Introspection, and Development Authenticates as Production Does](adr/0084-graphql-rejects-unauthenticated-requests-in-every-environment.adoc)
- [ADR 0085: The Player Adapts Quality across the Quality Ladder, and a Connection Hint Only Advises the Server](adr/0085-the-player-adapts-quality-and-a-connection-hint-only-advises.adoc)
- [ADR 0086: Encodes Keep the Source's HDR Range or 10 Bits With Client, Viewer and Worker Support](adr/0086-an-encode-keeps-the-sources-hdr-range-or-10-bits-when-allowed.adoc)
- [ADR 0087: A Source That Names No Matrix Is Read as BT.709 or BT.601 by Its Picture Size, and an H.264 Copy Names That Matrix](adr/0087-a-source-that-names-no-matrix-is-read-by-its-picture-size.adoc)
- [ADR 0088: Each Playback Session Keeps Typed Decision Reasons That Viewers and ServerAdmins See, and a Viewer Can Share a Playback Report](adr/0088-playback-sessions-keep-typed-decision-reasons-and-viewers-share-playback-reports.adoc)
- [ADR 0089: Variants Start on Demand, and the Variant a Player Leaves Runs Until the Switch Delivers](adr/0089-variants-start-on-demand-and-the-variant-a-player-leaves-runs-until-the-switch-delivers.adoc)
- [ADR 0090: An Idle Stream Session Keeps Its Segments for a ServerAdmin-Set Retention, and a Short Segment Disk Ends the Longest-Idle Stream Sessions First](adr/0090-an-idle-stream-session-keeps-its-segments-for-a-set-retention-and-a-short-disk-ends-the-longest-idle-first.adoc)
- [ADR 0091: A Stream Copy Changes the Source Video Only Through the Bitstream Rewrites That the Decision Lists, and the Worker Applies Them in Its Own Code](adr/0091-a-stream-copy-changes-the-source-video-only-through-listed-bitstream-rewrites.adoc)
- [ADR 0092: The Worker Converts Single-Track Dolby Vision Profile 7 to Profile 8.1 in Its Own Java Code, with a MEL or a FEL Alike](adr/0092-the-worker-converts-dolby-vision-profile-7-to-profile-8-1-in-java.adoc)
- [ADR 0093: Every Variant of a Stream Session Shares One Segment List on One Media Timeline](adr/0093-every-variant-of-a-stream-session-shares-one-segment-list-on-one-media-timeline.adoc)
- [ADR 0094: A Stream Session Ends at Its Media End, and Encodes Hold the Picture and Pad the Audio Up to It](adr/0094-a-stream-session-ends-at-its-media-end-and-encodes-hold-the-picture-and-pad-the-audio-up-to-it.adoc)
- [ADR 0095: An Encoded Attempt From a Later Segment Decodes From a Checked Source Keyframe](adr/0095-an-encoded-attempt-from-a-later-segment-decodes-from-a-checked-source-keyframe.adoc)
- [ADR 0096: A Profile's Language Preferences and Overrides Choose the Audio and the Subtitles](adr/0096-a-profiles-language-preferences-and-overrides-choose-the-audio-and-the-subtitles.adoc)
- [ADR 0097: Clients Draw Subtitles in Their Own Layer, and the Server Falls Back to WebVTT Renditions and Burn-In](adr/0097-clients-draw-subtitles-in-their-own-layer-and-the-server-falls-back-to-webvtt-renditions-and-burn-in.adoc)
- [ADR 0098: One Server-Wide Preset Setting, Resolved through One Preset Scale, Fixes Each Variant's Preset for Its Life](adr/0098-one-server-wide-preset-setting-fixes-each-variants-preset.adoc)
- [ADR 0099: The Server Names the Producers That Its Worker Pauses for a Seek's First Segment or Holds Back Far Ahead of the Viewer](adr/0099-the-server-names-producers-that-a-worker-pauses-or-holds-back.adoc)
- [ADR 0100: When a Hardware Encoder Fails, the Server Moves the Requested Variant to the Same Codec's Software Encoder and the Worker Withdraws the Backend](adr/0100-a-failed-hardware-encoder-hands-the-requested-variant-to-software.adoc)
- [ADR 0101: Direct Play and Library Scans Never Follow a Soft Link, and a Scan Stores What It Skips](adr/0101-direct-play-and-library-scans-never-follow-a-soft-link.adoc)
- [ADR 0102: Each Client Plays Through Its Platform's Own Player](adr/0102-each-client-plays-through-its-platforms-own-player.adoc)
- [ADR 0103: Each Quality Tier Is a 16:9 Picture Box in Either Orientation, and a Fixed Quality Has Its Tier's Box](adr/0103-each-quality-tier-is-a-16-9-picture-box-and-a-fixed-quality-has-its-tiers-box.adoc)
- [ADR 0104: The Client Attests Its Network Route, and an Optional Upload Budget Leaves Variants Out of a Playlist](adr/0104-the-client-attests-its-network-route-and-an-optional-upload-budget-leaves-variants-out-of-a-playlist.adoc)
- [ADR 0105: An Audio Encode Names Its Output Channel Layout, and Every Downmix Uses a Named Matrix, and a True-Peak Limiter Holds Each Channel That a Downmix Sums](adr/0105-an-audio-encode-names-its-output-channel-layout-and-every-downmix-uses-a-named-matrix-and-a-true-peak-limiter.adoc)
- [ADR 0106: When What Plays Differs from the Viewer's Choice, the Playback Session Names a Format Change and the Client Shows a Caution Symbol on the Control](adr/0106-the-playback-session-names-a-format-change-and-the-client-shows-a-caution-symbol.adoc)
- [ADR 0107: A Copy That Runs Short After the Whole Source Has Ended Ends Playback Normally at Its Real End](adr/0107-a-copy-that-runs-short-after-the-whole-source-has-ended-ends-playback-normally.adoc)
- [ADR 0108: The Server Can Start a Playback Session at a Start Position and Marks the Start Position in the HLS Multivariant Playlist](adr/0108-a-playback-session-can-start-at-a-start-position.adoc)
- [ADR 0109: The Probe Chooses One Standard Output Frame Rate per File](adr/0109-the-probe-chooses-one-standard-output-frame-rate-per-file.adoc)
- [ADR 0110: Encoded Attempts From Later Segments Decode in Hardware](adr/0110-encoded-attempts-from-later-segments-decode-in-hardware.adoc)
- [ADR 0111: A Client That Needs IDR Keyframes Gets a Copy Only When Every Keyframe Is Known to Be IDR](adr/0111-a-client-that-needs-idr-keyframes-gets-a-copy-only-when-every-keyframe-is-idr.adoc)
- [ADR 0112: A Subtitle Extraction Writes Each Text and PGS Track's Documents in Media Time, and Delivers the Media File's Fonts](adr/0112-a-subtitle-extraction-writes-each-text-tracks-documents-and-delivers-the-media-files-fonts.adoc)
- [ADR 0113: A Worker Reports Each Subtitle Extraction Attempt in One Call of Its Own, and Subtitle Extraction Has Its Own Capacity](adr/0113-a-worker-reports-each-subtitle-extraction-attempt-in-one-call-of-its-own.adoc)
- [ADR 0114: A Rendition's Name Is the Track's Title When the Title Is Unique, and Otherwise the Server Builds the Name From the Language and the Flags](adr/0114-a-renditions-name-is-the-tracks-unique-title-or-the-language-and-the-flags.adoc)
- [ADR 0115: FLAC and ALAC Encodes Write 16 or 24 Bits and Bound Each Segment by Frame Size](adr/0115-flac-and-alac-encodes-write-16-or-24-bits-count-their-pcm-bitrate-step-to-48-khz-first-and-flac-takes-7-or-more-channels.adoc)
- [ADR 0116: Image Subtitles Burn In Immediately and a Worker Prepares for Seeks in the Background](adr/0116-image-subtitles-burn-in-immediately-and-a-worker-prepares-for-seeks-in-the-background.adoc)
- [ADR 0117: The Schema Isolates Field Failures and Clients Decide What to Show](adr/0117-the-schema-isolates-field-failures-and-clients-decide-what-to-show.adoc)
- [ADR 0118: FLAC and ALAC Encodes Count Bits per Output Sample](adr/0118-flac-and-alac-encodes-count-bits-per-output-sample.adoc)
- [ADR 0119: Stream URLs Carry Signed Decisions, and the Gateway Routes Each Playback Session to One Server Instance](adr/0119-stream-urls-carry-signed-decisions-and-the-gateway-routes-each-playback-session-to-one-server-instance.adoc)
- [ADR 0120: Streamarr Processes Exchange Protobuf Messages Through NATS, and Playback Never Depends on NATS](adr/0120-streamarr-processes-exchange-protobuf-messages-through-nats-and-playback-never-depends-on-nats.adoc)
- [ADR 0121: A Separate Rust Library Watcher Reports Changed and Deleted Paths, and the Server Decides Which Changes Matter](adr/0121-a-separate-rust-library-watcher-reports-changed-and-deleted-paths-and-the-server-decides-which-changes-matter.adoc)
- [ADR 0122: PostgreSQL and db-scheduler Keep Durable Work, and NATS Only Tells Server Instances When to Check](adr/0122-postgresql-and-db-scheduler-keep-durable-work-and-nats-only-tells-server-instances-when-to-check.adoc)
- [ADR 0123: A Password Reset Works without a Session, and Each Known Client Has Its Own Login Limit](adr/0123-verified-account-recovery-reserves-one-check-of-the-new-password.adoc)
- [ADR 0124: The Server Groups Recently Added Media by Movie or Series](adr/0124-the-server-groups-recently-added-media-by-movie-or-series.adoc)
- [ADR 0125: A Dedicated Web Container Serves Streamarr-web on the Same Origin as the API](adr/0125-a-dedicated-web-container-serves-streamarr-web-on-the-same-origin-as-the-api.adoc)
- [ADR 0126: A ServerAdmin Can Present Seasons from Several Series Together](adr/0126-a-serveradmin-can-present-seasons-from-several-series-together.adoc)
- [ADR 0127: One Confirmed Position Can Cover Several Episodes](adr/0127-one-confirmed-position-can-cover-several-episodes.adoc)
- [ADR 0128: One Version of an Episode Can Span Several Files](adr/0128-one-version-of-an-episode-can-span-several-files.adoc)
- [ADR 0129: Every Action Names One Stream Session Registration, So a Stream Session Can Start Again at Once](adr/0129-every-action-names-one-stream-session-registration-so-a-stream-session-can-start-again-at-once.adoc)
- [ADR 0130: The Worker Makes Extra Variants Give Way, and Reports Its Load to Every Server Instance](adr/0130-the-worker-makes-extra-variants-give-way-and-reports-its-load-to-every-server-instance.adoc)
- [ADR 0131: The Headroom Model Learns Costs from CPU Time and Plans with the CPU That Other Software Leaves](adr/0131-the-headroom-model-learns-costs-from-cpu-time-and-plans-with-the-cpu-that-other-software-leaves.adoc)
- [ADR 0132: The Current Episode Follows the Last Watched Episode, and Up Next Follows the Playing File](adr/0132-the-current-episode-follows-the-last-watched-episode-and-up-next-follows-the-playing-file.adoc)
- [ADR 0133: The Server Decides Whether Up Next Starts by Itself, and Each Profile Owns the Autoplay Settings](adr/0133-the-server-decides-whether-up-next-starts-by-itself.adoc)
- [ADR 0134: The Client Prepares Up Next in a Playback Session of Its Own Before the Playing Episode Ends](adr/0134-the-client-prepares-up-next-in-a-playback-session-of-its-own.adoc)
- [ADR 0135: The Apple TV App Draws Its Own Player Controls over Apple's Player View](adr/0135-the-apple-tv-app-draws-its-own-player-controls-over-apples-player-view.adoc)
- [ADR 0136: Null in a Subscription Payload Never Means That Something Is Gone](adr/0136-null-in-a-subscription-payload-never-means-that-something-is-gone.adoc)
- [ADR 0137: The Worker Decides Which Job Attempts Pause, From What the Server Says About Each Viewer](adr/0137-the-worker-decides-which-job-attempts-pause-from-what-the-server-says-about-each-viewer.adoc)

## Domain language

[`GLOSSARY.md`](GLOSSARY.md) is the shared glossary for every Streamarr repository: server, transcode worker, web and Apple clients. Each repository's `CLAUDE.md` points here instead of keeping its own copy. Propose a new or sharpened term with a pull request to this repository, together with the ADR that settles it when one is needed.
