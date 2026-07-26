# Home Camera Dashboard

Private security camera dashboard backed by **Supabase** (auth + database + storage) and **LiveKit** (WHIP ingress + WebRTC playback). Cameras on my home LAN publish through a **Pi Zero + Pi 5** bridge pair, and a **gaming PC** runs **YOLO11n** cat detection on the same RTSP feed — saving annotated snapshots to Supabase Storage and surfacing them in the dashboard Activity tab.

## What it does

- **Live camera feeds** — Widget-based dashboard with draggable grid layout; each camera is a `stream_channels` row with WebRTC playback via LiveKit.
- **WHIP ingress management** — Generate and rotate ingress credentials from the app; Pi 5 bridge pushes H.264 from RTSP to LiveKit Cloud.
- **On-demand streaming** — Optional bridge mode that only runs the GStreamer pipeline while viewers are connected, saving Pi CPU.
- **Cat detection** — YOLO11n on an RTX 4070 SUPER (WSL2) watches the Pi Zero RTSP stream, uploads annotated snapshots to Supabase Storage, and inserts `detection_events` rows shown in the Activity widget.
- **Channel sharing** — Invite other users to view specific cameras with RLS-enforced access control.

## Architecture

**Home LAN on the left** — local device communication. **Cloud on the right** — Vercel dashboard between the browser, Supabase, and LiveKit.

```mermaid
flowchart TB
  subgraph lan["Home LAN"]
    CAM["CSI camera"]
    PZ["Pi Zero\nMediaMTX + rpicam / ffmpeg\nRTSP :8554"]
    P5["Pi 5 bridge\nDocker livekit/gstreamer\nrtspsrc → WHIP push"]
    GPU["Gaming PC (WSL2)\nYOLO11n cat_detector.py\nRTX 4070 SUPER"]
    CAM --> PZ
    PZ -->|"RTSP H.264\nrtsp://zero:8554/path"| P5
    PZ -->|"RTSP H.264\nsame stream"| GPU
  end

  subgraph cloud["Cloud"]
    LK["LiveKit Cloud\nIngress service + SFU"]
    SB["Supabase\nAuth + Postgres\nstream_channels, RLS"]
    APP["Next.js app\nCreateIngress + viewer tokens"]
  end

  P5 -->|"HTTPS WHIP\nfull WHIP URL"| LK
  GPU -->|"snapshots + detection_events"| SB
  APP --> SB
  APP -->|"LIVEKIT_API_KEY / SECRET\nCreateIngress API + mint JWT"| LK
  BROWSER["Web browser"] -->|"HTTPS"| APP
  BROWSER <-->|"WSS WebRTC\nsubscribe"| LK
```

### Why Pi Zero + Pi 5?

The **Pi Zero** (32-bit) encodes camera video and serves **RTSP on the LAN only** — it never holds LiveKit credentials. The **Pi 5** (64-bit) runs the official `livekit/gstreamer` Docker image with `whipsink` to push outbound WHIP to LiveKit Cloud. A 32-bit Zero cannot run that GStreamer plugin or container image, so the split keeps the camera-facing device off the public internet while the bridge handles cloud ingest.

### Video path (step by step)

1. **Pi Zero** — `rpicam-vid` pipes H.264 through `ffmpeg` into MediaMTX at `rtsp://<zero-ip>:8554/cam`.
2. **Pi 5 bridge** — GStreamer `rtspsrc → rtph264depay → h264parse → rtph264pay → whipsink` pushes to the full WHIP URL from Manage cameras.
3. **LiveKit Ingress** — Validates the WHIP handshake, forwards H.264 passthrough (transcoding disabled), and publishes into a room named after the channel UUID.
4. **Next.js app** — Mints short-lived viewer JWTs (`canSubscribe: true`, `canPublish: false`); browser joins the same room over WebRTC.

### Cat detection path

```mermaid
sequenceDiagram
  participant PZ as Pi Zero RTSP
  participant GPU as Gaming PC (WSL2)
  participant YOLO as YOLO11n (RTX 4070)
  participant SB as Supabase
  participant APP as Dashboard Activity tab

  PZ->>GPU: RTSP stream (LAN)
  loop Every frame (~50ms on GPU)
    GPU->>YOLO: Frame inference
    YOLO-->>GPU: Cat detected (COCO class 15)
  end
  GPU->>SB: Upload annotated snapshot to Storage
  GPU->>SB: Insert detection_events row
  APP->>SB: Query recent events
  SB-->>APP: Show in Activity widget
```

The detector runs as a **systemd service in WSL2** with PyTorch CUDA, Ultralytics, and OpenCV. A Windows Task Scheduler job wakes WSL at logon so the service auto-starts. `SKIP_FRAMES=1` runs inference on every frame on the GPU (~50 ms/frame vs ~500 ms on Pi 5 CPU).

## Home LAN device roles

| Device | Role | Key software |
|--------|------|--------------|
| **Pi Zero** | Camera encode + LAN RTSP server | MediaMTX, `rpicam-vid`, `ffmpeg`, systemd |
| **Pi 5** | WHIP bridge to LiveKit | Docker `livekit/gstreamer:1.26.7-prod-rs`, GStreamer `whipsink` |
| **Gaming PC** | GPU cat detection + snapshot saving | WSL2 Ubuntu, YOLO11n, Ultralytics, OpenCV, systemd |
| **Vercel** | Web dashboard + API | Next.js 16, LiveKit Server SDK |
| **LiveKit Cloud** | Ingress + WebRTC SFU | WHIP ingest, room per channel UUID |
| **Supabase** | Auth, metadata, detections | Postgres RLS, Storage bucket for snapshots |

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, Tailwind CSS 4, react-grid-layout |
| Streaming | LiveKit Cloud (WHIP ingress + WebRTC), `@livekit/components-react` |
| Auth & DB | Supabase Auth, Postgres with RLS, Supabase Storage |
| Edge devices | Raspberry Pi Zero + Pi 5, MediaMTX, GStreamer, Docker |
| ML inference | YOLO11n (Ultralytics), PyTorch CUDA on RTX 4070 SUPER via WSL2 |
| Hosting | Vercel (web app) |

## Security boundaries

| Secret | Where it lives |
|--------|----------------|
| `LIVEKIT_API_KEY` / `SECRET` | Next.js server only — mints viewer tokens and manages ingress |
| `SUPABASE_SERVICE_ROLE_KEY` | Cat detector on gaming PC only — bypasses RLS for detection inserts |
| Full WHIP URL | Pi 5 env file only — outbound push credential |
| RTSP URL | Pi 5 bridge + gaming PC — LAN-only, no public exposure |

The Pi Zero stays off the public internet. Only outbound HTTPS (WHIP) and LAN RTSP traffic leave the camera side of the network.
