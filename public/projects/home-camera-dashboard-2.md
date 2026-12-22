# Home Camera Dashboard 2.0 (Frigate NVR)

Second generation of the home camera project: a **local NVR** instead of LiveKit Cloud. **Frigate** on a **Raspberry Pi 5** records five cameras to a USB SSD: three LAN cameras plus a **Ring** camera and a **Nanit Pro** baby monitor. Remote UI is **Tailscale Serve** (HTTPS), not a public port forward. This replaces the WHIP / WebRTC cloud path from the earlier Home Camera Dashboard on this site for day-to-day viewing and recording.

## What it does

- **Three live LAN cameras** — Pi Zero CSI (video only) plus two Wyze Cam v3s running **Thingino**, each pulled once over LAN RTSP.
- **Ring and Nanit Pro** — A Ring camera and a Nanit Pro baby monitor are pulled into the same Frigate dashboard, so every camera in the house lives in one place.
- **Hands-off Ring auth** — I forked go2rtc so the Ring OAuth flow runs automatically when its session expires, instead of a manual re-login every month.
- **Motion recordings** — 3-day retain on a USB SSD mounted into the Frigate container. Object detection is off (no Coral / Hailo).
- **Listen and talk** — Thingino cameras record AAC and restream Opus for browser live view. Two-way talk uses go2rtc’s RTSP backchannel and only works in a secure context (HTTPS).
- **Private access** — Authenticated Frigate UI on one published port. LAN uses a local nginx name over HTTP; off-LAN and talk use Tailscale HTTPS. Funnel is off.

## Why 2.0

Version 1.0 was a learning stack: LiveKit Cloud ingress, Vercel, Supabase, and GPU cat detection. 2.0 is the NVR I actually leave running: **no cloud video path** for the LAN cameras, one go2rtc restream per camera, and the Pi 5 as the recorder.

## Architecture

**Home LAN** — cameras publish RTSP. **Pi 5** — Frigate’s go2rtc is the only LAN reader. Live viewers attach to the restream inside the container.

```mermaid
flowchart TB
  subgraph lan["Home LAN"]
    CSI["CSI Module 3"]
    PZ["Pi Zero 2 W\nMediaMTX RTSP"]
    V31["Wyze Cam v3\nThingino"]
    V32["Wyze Cam v3\nThingino"]
    P5["Pi 5\nFrigate + go2rtc\nUSB SSD"]
    CSI --> PZ
    PZ -->|"one TCP pull"| P5
    V31 -->|"one RTSP pull"| P5
    V32 -->|"one RTSP pull"| P5
  end

  subgraph access["Access"]
    NGINX["LAN nginx\nHTTP UI"]
    TS["Tailscale Serve\nHTTPS UI + talk"]
  end

  P5 --> NGINX
  P5 --> TS
```

### Restream rule

Each camera has **exactly one** Frigate go2rtc session. Opening the UI on a phone and a laptop does not add RTSP clients on the Zero or the Wyzes. ffmpeg never dials a camera IP — it reads `127.0.0.1` inside the container.

### Video path

1. **Pi Zero** — Camera Module 3 encodes 1920×1080 H.264. MediaMTX publishes a single RTSP path on the LAN.
2. **Thingino v3s** — Local RTSP main stream (record, live, talk) and substream (detect role, currently idle).
3. **go2rtc** — One pull per stream, then restream for ffmpeg, WebRTC live, and talk-back.
4. **ffmpeg** — Hardware accel on the Pi 5 (`preset-rpi-64-h264`). Motion clips and snapshots go to the SSD.

### Ring OAuth fork

go2rtc's Ring source authenticates with a token that has to be refreshed through Ring's OAuth login, which normally meant logging in again by hand about once a month. My go2rtc fork runs that OAuth flow automatically, so the Ring stream keeps recording without me touching it.

### Talk path

Thingino advertises an RTSP audio backchannel on the always-connected main stream. go2rtc transcodes AAC to Opus for the browser. The Frigate UI only enables the microphone when the page is HTTPS (`window.isSecureContext`). LAN HTTP is for watching; Tailscale HTTPS is for talking through the v3 speakers.

## Device roles

| Device | Role | Software |
|--------|------|----------|
| **Pi Zero 2 W** | CSI encode + LAN RTSP publisher | MediaMTX, libcamera / rpicam |
| **Wyze Cam v3 × 2** | LAN RTSP + mic + speaker | Thingino (open firmware) |
| **Ring camera** | Cloud camera pulled into Frigate | go2rtc Ring source (forked for automatic OAuth) |
| **Nanit Pro** | Baby monitor pulled into Frigate | go2rtc |
| **Pi 5** | NVR, restream, UI | Frigate (Docker), go2rtc (fork), nginx, Tailscale |
| **USB SSD** | Motion clips and snapshots | ext4 at `/mnt/frigate` |

## Stack

| Layer | Technology |
|-------|------------|
| NVR | Frigate (`ghcr.io/blakeblackshear/frigate:stable`), go2rtc, ffmpeg |
| Cameras | Raspberry Pi Camera Module 3, Thingino on Wyze Cam v3, Ring, Nanit Pro |
| Storage | USB SSD, motion retain 3 days |
| Access | nginx on LAN, Tailscale Serve for HTTPS |
| Remote mesh | Tailscale (no router port forward, Funnel off) |

## Security boundaries

| Boundary | How it is held |
|---------|----------------|
| Camera credentials | Stay on the LAN and in a gitignored Frigate env file — not in tracked config |
| RTSP | LAN only; go2rtc is the single subscriber per camera |
| UI | Authenticated Frigate frontend; unauthenticated API port is not published |
| Remote | Tailscale Serve HTTPS; no public Funnel, no cloud SFU |

The Pi Zero never holds NVR credentials. Thingino cameras are local RTSP devices, not Wyze-cloud app cameras.
